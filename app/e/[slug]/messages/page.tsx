import type { Metadata } from 'next'
import Link from 'next/link'
import { sql } from 'drizzle-orm'
import { respondRequest } from '@/app/e/[slug]/network-actions'
import { PersonAvatar } from '@/components/ui/ModeBadge'
import { EventClosed, EventShell } from '@/components/EventShell'
import { NetworkNotice } from '@/components/NetworkNotice'
import { SetUpFirst } from '@/components/PeopleList'
import { withAttendeeDb } from '@/lib/db'
import { formatWhen } from '@/lib/events'
import { attendeeSession, networkingInfo, rowsOf, unreadCount } from '@/lib/networking'

export const metadata: Metadata = { title: 'Messages', robots: { index: false, follow: false } }

interface Row { id: string; status: string; incoming: boolean; other_id: string; other_name: string | null; other_tag: string | null; first_body: string | null; unread: number }

/** Requests for me, my conversations, and requests I am waiting on. Organisers never see these. */
export default async function MessagesPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ ok?: string; e?: string; tab?: string }> }) {
  const { slug } = await params
  const query = await searchParams
  const session = await attendeeSession(slug)
  if (!session) return <EventClosed />
  const { ctx, me } = session
  if (!me) return <SetUpFirst slug={slug} name={ctx.name} />

  const [rows, unread, net] = await Promise.all([
    withAttendeeDb(me.id, async (tx) => rowsOf<Row>(await tx.execute(sql`
      select r.id, r.status, r.to_attendee_id = ${me.id}::uuid as incoming,
             o.id as other_id, o.display_name as other_name, o.tag as other_tag,
             (select m.body from event_messages m where m.request_id = r.id order by m.created_at limit 1) as first_body,
             (select count(*)::int from event_messages m where m.request_id = r.id and m.read_at is null and m.from_attendee_id <> ${me.id}::uuid) as unread
      from message_requests r
      left join event_attendees o on o.id = case when r.from_attendee_id = ${me.id}::uuid then r.to_attendee_id else r.from_attendee_id end
      order by r.created_at desc`))),
    unreadCount(me.id),
    networkingInfo(ctx.eventId),
  ])
  const incoming = rows.filter((r) => r.incoming && r.status === 'pending')
  const talking = rows.filter((r) => r.status === 'accepted')
  const waiting = rows.filter((r) => !r.incoming && r.status !== 'accepted')
  const tab = ['requests', 'chats', 'sent'].includes(query.tab ?? '') ? query.tab : incoming.length ? 'requests' : 'chats'
  const back = `/e/${slug}/messages`

  return (
    <EventShell eyebrow={ctx.name} title="Conversations start here" subtitle="A hello can go a long way." navigation={{ slug, active: 'messages', unread }}>
      <NetworkNotice ok={query.ok} e={query.e} />
      <nav className="attendee-message-tabs" aria-label="Message folders">{([['requests', 'Requests', incoming.length], ['chats', 'Chats', talking.length], ['sent', 'Sent', waiting.length]] as const).map(([key, label, count]) => <Link key={key} href={`${back}?tab=${key}`} aria-current={tab === key ? 'page' : undefined}>{label}<span>{count}</span></Link>)}</nav>
      {!net.messaging && <p className="mb-4 text-sm leading-6 text-[var(--muted)]">The organiser has not turned on messages for this event.</p>}
      {net.messaging && net.state === 'follow_up' && <p className="mb-4 text-sm leading-6 text-[var(--muted)]">The event has ended. You can reply in accepted conversations until {formatWhen(net.repliesUntil)}; new requests are closed.</p>}
      {net.messaging && (net.state === 'live' || net.state === 'follow_up') && <KeepNotice slug={slug} until={formatWhen(net.repliesUntil)} />}

      <div className="grid gap-6">
        {tab === 'requests' && <section className="attendee-request-grid" aria-label="Requests for you">
          {!incoming.length && <p className="text-sm text-[var(--muted)]">No new requests.</p>}
          {incoming.map((r) => (
            <article key={r.id} className="attendee-request-card">
              <PersonAvatar name={r.other_name ?? 'An attendee'} /><div>
              <h2><Link href={`/e/${slug}/a/${r.other_id}?from=${encodeURIComponent(back)}`}>{r.other_name ?? 'An attendee'}</Link></h2><code>{r.other_tag}</code>
              {r.first_body && <blockquote>{r.first_body}</blockquote>}
              <form action={respondRequest} className="flex flex-wrap gap-2">
                <input type="hidden" name="slug" value={slug} /><input type="hidden" name="back" value={back} /><input type="hidden" name="request" value={r.id} />
                <button name="action" value="accept" className="action-primary">Accept</button>
                <button name="action" value="decline" className="action-secondary">Decline</button>
                <button name="action" value="block" className="text-sm font-bold text-[var(--danger)] underline">Block</button>
              </form>
              </div>
            </article>
          ))}
        </section>}

        {tab === 'chats' && <section className="grid gap-3">
          <h2 className="font-extrabold">Conversations</h2>
          {!talking.length && <p className="text-sm text-[var(--muted)]">None yet. Find someone and send a request from their card.</p>}
          {talking.map((r) => (
            <Link key={r.id} href={`/e/${slug}/messages/${r.id}`} className="flex items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] p-5 hover:border-[var(--accent)]">
              <PersonAvatar name={r.other_name ?? 'An attendee'} />
              <span className="font-bold">{r.other_name ?? 'An attendee'} <span className="font-mono text-xs font-normal text-[var(--muted)]">{r.other_tag}</span></span>
              {r.unread > 0 && <span className="rounded-full bg-[var(--lime)] px-2 text-xs font-extrabold text-[var(--on-lime)]">{r.unread} new</span>}
            </Link>
          ))}
        </section>}

        {tab === 'sent' && (
          <section className="grid gap-2">
            <h2 className="font-extrabold">Sent by you</h2>
            {!waiting.length && <p className="text-sm text-[var(--muted)]">Your introductions will appear here.</p>}
            {waiting.map((r) => (
              <p key={r.id} className="flex justify-between rounded-xl border border-[var(--line)] p-3 text-sm">
                <span>{r.other_name ?? 'An attendee'}</span>
                <span className="text-[var(--muted)]">{r.status === 'pending' ? 'Waiting for a reply' : 'Not accepted'}</span>
              </p>
            ))}
          </section>
        )}
      </div>
    </EventShell>
  )
}

/** During and just after the event: when messages close, and how to keep a copy (a linked ScanMe account). */
function KeepNotice({ slug, until }: { slug: string; until: string }) {
  return (
    <div className="attendee-message-notice">
      <p><strong>Messages close {until}</strong>, 48 hours after the event ends. Swap contact details in a conversation if you want to stay in touch.</p>
      <p className="mt-1 text-[var(--muted)]">Want to keep reading them after that? <Link className="font-bold text-[var(--accent)] underline" href={`/e/${slug}#keep`}>Add this event to your free ScanMe account</Link> to read your accepted conversations there (read-only).</p>
    </div>
  )
}
