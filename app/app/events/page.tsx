import Link from 'next/link'
import { desc, eq, sql } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { Plus, Ticket } from '@phosphor-icons/react/dist/ssr'
import { PageIntro } from '@/components/workspace/PageIntro'
import { EventListings } from '@/components/workspace/EventListings'
import { schema, withOwnerDb } from '@/lib/db'
import { eventPhase, formatWhen } from '@/lib/events'
import { rowsOf } from '@/lib/networking'
import { requireOwner } from '@/lib/owner'

/** "Join an event": the event link is /e/<slug>, so a pasted link or bare code both work. */
async function joinEvent(formData: FormData) {
  'use server'
  const raw = String(formData.get('code') ?? '').trim().toLowerCase()
  const slug = raw.match(/\/e\/([a-z0-9-]{1,80})/)?.[1] ?? raw.replace(/[^a-z0-9-]/g, '').slice(0, 80)
  redirect(slug ? `/e/${slug}` : '/app/events')
}

interface Attended { event_id: string; slug: string; name: string; starts_at: string; tag: string; is_open: boolean }

export default async function EventsPage() {
  const session = await requireOwner()
  // Separate transactions: a failure in one must not abort the other.
  const [events, attended] = await Promise.all([
    withOwnerDb(session.user.id, (db) => db
      .select({
        id: schema.events.id,
        name: schema.events.name,
        venue: schema.events.venue,
        startsAt: schema.events.startsAt,
        status: schema.events.status,
        capacity: schema.events.capacity,
        coverUrl: schema.events.coverUrl,
        endsAt: schema.events.endsAt,
        directoryExpiresAt: schema.events.directoryExpiresAt,
        // `events.id` literally, not ${schema.events.id}: see the note in app/app/modes/page.tsx.
        attendees: sql<number>`(select count(*)::int from event_attendees a where a.event_id = events.id)`,
      })
      .from(schema.events)
      .where(eq(schema.events.userId, session.user.id))
      .orderBy(desc(schema.events.startsAt))),
    // ponytail: empty until the M8 database change is applied; the catch keeps the tab working before then.
    withOwnerDb(session.user.id, async (db) => rowsOf<Attended>(await db.execute(sql`select * from my_attended_events()`))).catch(() => [] as Attended[]),
  ])

  return (
    <div className="grid gap-7">
      <PageIntro title="Good people. Great events." body="Manage your events and find the ones you are part of." action={<Link href="/app/events/new" className="action-primary"><Plus size={18} weight="bold" />New event</Link>} />

      <form action={joinEvent} className="soft-card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <label className="field-label flex-1">Join an event<input className="field-input" name="code" required maxLength={200} placeholder="Paste the event link or code" /></label>
        <button className="action-secondary"><Ticket size={18} />Open event</button>
      </form>

      <EventListings events={events.map(event => {
        const phase = event.status === 'published' ? eventPhase(event.startsAt, event.endsAt, event.directoryExpiresAt) : null
        const status = phase ?? (event.status === 'cancelled' ? 'Cancelled' : event.status === 'awaiting_payment' ? 'Awaiting payment' : 'Draft')
        return { id: event.id, name: event.name, when: formatWhen(event.startsAt), day: event.startsAt.toLocaleString('en-GB', { day: 'numeric', timeZone: 'Europe/London' }), month: event.startsAt.toLocaleString('en-GB', { month: 'short', timeZone: 'Europe/London' }).toUpperCase(), venue: event.venue, coverUrl: event.coverUrl, status, guests: event.attendees, capacity: event.capacity, cta: event.status === 'draft' || event.status === 'awaiting_payment' ? 'Continue setup' : phase === 'Closed' ? 'View summary' : 'Manage event' }
      })} attended={attended.map(event => ({ id: event.event_id, name: event.name, when: formatWhen(new Date(event.starts_at)), slug: event.slug, tag: event.tag, open: event.is_open }))} />
    </div>
  )
}
