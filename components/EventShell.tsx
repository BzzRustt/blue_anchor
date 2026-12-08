import { Scan } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { BusyForms } from '@/components/BusyForms'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Brand } from '@/components/Brand'
import { AttendeeNav, type AttendeeNavigation } from '@/components/AttendeeNav'
import { RouteMotion } from '@/components/ui/RouteMotion'

/** The public attendee frame. Mirrors the visitor page at /t/[code] so both feel like one product. */
export function EventShell({ eyebrow, title, subtitle, cover, children, navigation }: { eyebrow?: string; title: string; subtitle?: string; /** Address of the event cover photo, when the organiser added one. */ cover?: string; children?: ReactNode; navigation?: AttendeeNavigation }) {
  if (navigation) return <div className="attendee-workspace">
    <aside className="attendee-sidebar"><Link href="/" aria-label="ScanMe home"><Brand inverse /></Link><p>{eyebrow ?? 'Your event'}</p><AttendeeNav {...navigation} /></aside>
    <div className="min-w-0"><header className="attendee-topbar"><Link href="/" aria-label="ScanMe home"><Brand inverse /></Link><span className="text-sm font-semibold">{eyebrow ?? 'Your event'}</span><ThemeToggle /></header>
      <main className="attendee-content"><BusyForms /><RouteMotion><header className="attendee-page-heading"><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</header>
        {/* eslint-disable-next-line @next/next/no-img-element -- event cover is already re-encoded by the server */}
        {cover && <img src={cover} alt="" width={1280} height={640} className="attendee-cover" />}{children}</RouteMotion></main>
    </div><div className="attendee-mobile-nav"><AttendeeNav {...navigation} variant="mobile" /></div>
  </div>
  return (
    <main className="min-h-dvh bg-[var(--accent-soft)] px-4 py-6 sm:grid sm:place-items-center sm:py-10">
      <article className="mx-auto w-full max-w-[520px] overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface-strong)] shadow-[var(--shadow)]">
        <div className="h-2 bg-[var(--accent)]" />
        {/* eslint-disable-next-line @next/next/no-img-element -- already re-encoded and sized by the server */}
        {cover && <img src={cover} alt="" width={1280} height={640} className="aspect-[2/1] w-full object-cover" />}
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs font-extrabold uppercase tracking-[.14em] text-[var(--accent-strong)]">{eyebrow ?? 'Event'}</span>
            <div className="flex items-center gap-2">
              <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-extrabold hover:underline"><Scan size={16} className="text-[var(--accent)]" />scanme</Link>
              <ThemeToggle />
            </div>
          </div>
          <BusyForms />
          <h1 className="mt-6 text-3xl font-extrabold tracking-[-.055em]">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </article>
    </main>
  )
}

/**
 * One page for a closed, expired and nonexistent event, with identical wording, so the page
 * cannot be used to find out which event slugs exist.
 */
export function EventClosed() {
  return (
    <EventShell title="This event isn’t open" subtitle="The event may have ended, or the link may be wrong. Ask the organiser for the current link.">
      {/* Same for every slug, so it reveals nothing. The conversion path after an event closes. */}
      <div className="grid gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <p className="font-extrabold">Met good people there?</p>
        <p className="text-sm leading-6 text-[var(--muted)]">If you added this event to your ScanMe account, you can read your accepted conversations there (read-only), under Events, Attending, unless the organiser has deleted the event. You can also get your own permanent ScanMe code for free.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Link href="/login?next=/app/events" className="action-primary w-full justify-center">Sign in to see them</Link>
          <Link href="/signup" className="action-secondary w-full justify-center">Create a free account</Link>
        </div>
      </div>
    </EventShell>
  )
}
