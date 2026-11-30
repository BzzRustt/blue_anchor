'use client'

import { useMemo, useState } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { ResponseDetail, ResponseRow } from '@/components/workspace/ResponseRow'
import type { InboxItem } from '@/lib/inbox'

/** The inbox list with a search box. Searches the answers, Mode and visitor label already on the page; nothing is sent anywhere. */
export function InboxList({ items }: { items: InboxItem[] }) {
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState<InboxItem | null>(null)
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return items
    return items.filter((item) => [item.campaignName ?? '', item.mode ?? '', `visitor ${item.visitor}`, ...item.answers.flat()].join(' ').toLowerCase().includes(needle))
  }, [items, q])

  // The reader shows the live copy of the picked response, or the snapshot if it has just left this list (for example once it is read in Unread).
  const current = picked ? items.find((item) => item.id === picked.id) ?? picked : null

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="min-w-0 lg:border-r lg:border-[var(--line)]">
      <label className="relative block border-b border-[var(--line)] p-3 sm:p-4">
        <span className="sr-only">Search messages</span>
        <MagnifyingGlass size={18} className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-[var(--muted)] sm:left-7" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages" className="field-input !pl-10" />
      </label>
      {shown.length === 0
        ? <p className="p-8 text-center text-sm text-[var(--muted)]">No messages match &ldquo;{q}&rdquo;.</p>
        : <ul className="divide-y divide-[var(--line)]">{shown.map((item) => <ResponseRow key={item.id} item={item} selected={current?.id === item.id} onSelect={setPicked} />)}</ul>}
      <p className="border-t border-[var(--line)] px-4 py-3 text-xs text-[var(--muted)]">{q ? `${shown.length} of ${items.length} messages` : `${items.length} ${items.length === 1 ? 'message' : 'messages'}`}</p>
      </div>
      <section aria-label="Message" className="hidden min-h-[420px] lg:block">
        {current ? (
          <div key={current.id} className="sticky top-20">
            <header className="border-b border-[var(--line)] p-5"><h2 className="text-xl font-extrabold tracking-[-.03em]">{current.campaignName ?? 'Deleted Mode'}</h2><p className="mt-1 text-xs text-[var(--muted)]">{current.mode ? current.mode.replace(/^./, (c) => c.toUpperCase()) : 'Mode'} · Visitor {current.visitor} · {new Date(current.submittedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' })}</p></header>
            <ResponseDetail item={current} onDone={() => setPicked(null)} />
          </div>
        ) : <p className="grid h-full min-h-[420px] place-items-center p-8 text-center text-sm text-[var(--muted)]">Select a message to read it here.</p>}
      </section>
    </div>
  )
}
