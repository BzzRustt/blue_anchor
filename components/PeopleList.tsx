import Link from 'next/link'
import { EventShell } from '@/components/EventShell'
import type { FoundPerson } from '@/lib/networking'
import { PersonAvatar } from '@/components/ui/ModeBadge'
import { CaretRight } from '@phosphor-icons/react/dist/ssr'

/** `from` is the list's own address, so the person card can link straight back to these results. */
export function PeopleList({ slug, people, empty, questions, from }: { slug: string; people: Pick<FoundPerson, 'id' | 'tag' | 'display_name' | 'answers'>[]; empty: string; questions: { id: string }[]; from?: string }) {
  if (!people.length) return <p className="text-sm text-[var(--muted)]">{empty}</p>
  return (
    <ul className="attendee-people-grid">
      {people.map((p) => {
        const first = questions.map((q) => p.answers?.[q.id]).find(Boolean)
        return (
          <li key={p.id}>
            <Link href={`/e/${slug}/a/${p.id}${from ? `?from=${encodeURIComponent(from)}` : ''}`} className="attendee-person-card">
              <PersonAvatar name={p.display_name || 'Attendee'} />
              <div className="min-w-0 flex-1"><strong>{p.display_name}</strong><code>{p.tag}</code>{first && <p>{first}</p>}</div><CaretRight size={18} className="mt-2 shrink-0 text-[var(--muted)]" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function SetUpFirst({ slug, name }: { slug: string; name: string }) {
  return (
    <EventShell eyebrow={name} title="Set up your profile first">
      <p className="text-sm leading-6 text-[var(--muted)]">Finding people, saving them and messages are for attendees with an event profile on this device.</p>
      <Link href={`/e/${slug}`} className="action-primary mt-4 w-full justify-center">Go to the event page</Link>
    </EventShell>
  )
}
