import Link from 'next/link'
import { BookmarkSimple, ChatCircle, Ticket, UsersThree } from '@phosphor-icons/react/dist/ssr'

const TABS = [
  ['event', '', 'Event'],
  ['people', '/people', 'People'],
  ['saved', '/saved', 'Saved'],
  ['messages', '/messages', 'Messages'],
] as const

/** The focused attendee navigation: only what a temporary attendee needs, no account menus. */
export type AttendeeNavigation = { slug: string; active: (typeof TABS)[number][0]; unread?: number }
const icons = { event: Ticket, people: UsersThree, saved: BookmarkSimple, messages: ChatCircle }

export function AttendeeNav({ slug, active, unread = 0, variant = 'sidebar' }: AttendeeNavigation & { variant?: 'sidebar' | 'mobile' }) {
  return (
    // The same destinations are used in the desktop sidebar and mobile bottom navigation.
    <nav aria-label="Event" className="attendee-nav" data-layout={variant}>
      {TABS.map(([key, path, label]) => { const Icon = icons[key]; return (
        <Link
          key={key}
          href={`/e/${slug}${path}`}
          aria-current={active === key ? 'page' : undefined}
          className="relative"
        >
          <Icon size={23} aria-hidden="true" /><span>{label}</span>
          {key === 'messages' && unread > 0 && <span className="attendee-nav-count"><span className="sr-only">, unread: </span>{unread}</span>}
        </Link>
      )})}
    </nav>
  )
}
