'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CalendarBlank, MagnifyingGlass } from '@phosphor-icons/react'

export type EventListing = { id: string; name: string; when: string; day: string; month: string; venue: string | null; coverUrl: string | null; status: string; guests: number; capacity: number | null; cta: string }
export type AttendedListing = { id: string; name: string; when: string; slug: string; tag: string; open: boolean }

export function EventListings({ events, attended }: { events: EventListing[]; attended: AttendedListing[] }) {
  const [tab, setTab] = useState('organising')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const filtered = events.filter(event => event.name.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || event.status === status))
  const statuses = [...new Set(events.map(event => event.status))]
  return <section>
    <div className="event-list-toolbar"><nav aria-label="Your events" className="flex gap-5"><button type="button" aria-pressed={tab === 'organising'} onClick={() => setTab('organising')}>Organising <span>{events.length}</span></button><button type="button" aria-pressed={tab === 'attending'} onClick={() => setTab('attending')}>Attending <span>{attended.length}</span></button></nav>{tab === 'organising' && <div className="flex gap-2"><label><span className="sr-only">Event status</span><select className="field-select" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}</select></label><label className="relative"><span className="sr-only">Search events</span><MagnifyingGlass size={17} className="absolute left-3 top-3 text-[var(--muted)]" /><input type="search" placeholder="Search events" className="field-input !pl-9" value={query} onChange={event => setQuery(event.target.value)} /></label></div>}</div>
    {tab === 'organising' ? <div className="event-list">
      {!filtered.length && <div className="soft-card p-8 text-center"><CalendarBlank size={30} className="mx-auto text-[var(--coral-ink)]" /><h2 className="mt-3 font-semibold">{events.length ? 'No matching events' : 'Make room for your first event.'}</h2><p className="mt-2 text-sm text-[var(--muted)]">{events.length ? 'Try a different name or status.' : 'Create an event, add your guest list and publish when you are ready.'}</p>{!events.length && <Link href="/app/events/new" className="action-primary mt-4">Create your first event</Link>}</div>}
      {filtered.map(event => <article key={event.id} className="event-row">
        {/* eslint-disable-next-line @next/next/no-img-element -- covers are re-encoded by the upload action */}
        {event.coverUrl ? <img src={event.coverUrl} alt="" width={100} height={85} className="event-row-photo" /> : <span className="event-row-photo fallback"><CalendarBlank size={29} /></span>}
        <span className="date-tile"><small>{event.month}</small><strong>{event.day}</strong></span><div><h3><Link href={`/app/events/${event.id}`}>{event.name}</Link></h3><p>{event.when}</p>{event.venue && <p>{event.venue}</p>}</div><div className="event-row-status"><span className={event.status === 'Draft' || event.status === 'Awaiting payment' ? 'status-draft' : event.status === 'Cancelled' || event.status === 'Closed' ? 'plan-badge' : 'status-live'}>{event.status}</span><p>{event.capacity ? `${event.guests} / ${event.capacity} guests` : `${event.guests} tags issued`}</p></div><Link href={`/app/events/${event.id}`} className="event-row-cta action-secondary">{event.cta}</Link>
      </article>)}
    </div> : <div className="event-list">{!attended.length && <p className="soft-card p-6 text-sm text-[var(--muted)]">Events you add to your account appear here, including a read-only copy of your conversations after they close.</p>}{attended.map(event => <article key={event.id} className="soft-card flex flex-wrap items-center justify-between gap-4 p-5"><div><h2 className="font-semibold">{event.name}</h2><p className="mt-1 text-sm text-[var(--muted)]">{event.when} · tag {event.tag}{!event.open && ' · closed'}</p></div><div className="flex gap-2">{event.open && <Link href={`/e/${event.slug}`} className="action-secondary">Open event</Link>}<Link href={`/app/events/history/${event.id}`} className="action-secondary">Conversations</Link></div></article>)}</div>}
  </section>
}
