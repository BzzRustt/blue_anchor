'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { EnvelopeSimple, MagnifyingGlass, ShieldCheck } from '@phosphor-icons/react'
import { ResponseDetail, ResponseHeading, ResponseRow } from '@/components/workspace/ResponseRow'
import type { InboxItem } from '@/lib/inbox'

/** The inbox list with a search box. Searches the answers, Mode and visitor label already on the page; nothing is sent anywhere. */
export function InboxList({ items, controls, empty }: { items: InboxItem[]; controls?: ReactNode; empty?: ReactNode }) {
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
    <div className="inbox-frame">
      <div className="inbox-list-panel">
      <div className="inbox-toolbar"><label className="relative block">
        <span className="sr-only">Search messages</span>
        <MagnifyingGlass size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPicked(null) }} placeholder="Search messages" className="field-input !pl-10" />
      </label>
      {controls}</div>
      <div className="inbox-scroll">
      {shown.length === 0
        ? q ? <p className="p-8 text-center text-sm text-[var(--muted)]">No messages match &ldquo;{q}&rdquo;.</p> : empty
        : <ul>{shown.map((item) => <ResponseRow key={item.id} item={item} selected={current?.id === item.id} onSelect={setPicked} />)}</ul>}
      </div>
      <p className="inbox-list-footer">{q ? `${shown.length} of ${items.length} messages` : `${items.length} ${items.length === 1 ? 'message' : 'messages'}`}</p>
      </div>
      <section aria-label="Selected response" className="inbox-reader">
        {current ? (
          <div key={current.id} className="inbox-reader-view">
            <div className="inbox-reader-title">Message</div>
            <ResponseHeading item={current} />
            <ResponseDetail item={current} onDone={() => setPicked(null)} />
            <p className="reader-privacy"><ShieldCheck size={17} />Only you can see this response.</p>
          </div>
        ) : <div className="inbox-reader-empty"><EnvelopeSimple size={32} /><h2>A little room to connect.</h2><p>Choose a message to read the full story.</p></div>}
      </section>
    </div>
  )
}
