'use client'

import { useId, useRef, useState, useTransition } from 'react'
import { Archive, ArrowCounterClockwise, Check, EnvelopeSimple, Flag, Prohibit, X } from '@phosphor-icons/react'
import { archiveResponse, blockSender, markResponseRead, markResponseUnread, reportResponse, unarchiveResponse, unblockSender } from '@/app/app/actions'
import { useToast } from '@/components/Toaster'
import type { InboxItem } from '@/lib/inbox'
import { responsePresentation } from '@/lib/inbox-presentation'
import { ModeBadge, PersonAvatar } from '@/components/ui/ModeBadge'

const modeName = (mode: string | null) => (mode ? mode.replace('_', ' ').replace(/^./, (c) => c.toUpperCase()) : 'Mode')
const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' })
const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`

const repeatOf = (item: InboxItem) => (item.fromSame > 1 ? `Same visitor · ${ordinal(item.nth)} of ${item.fromSame}` : null)

export function ResponseHeading({ item }: { item: InboxItem }) {
  const { sender, anonymous } = responsePresentation(item)
  return <header className="response-heading"><PersonAvatar name={sender} anonymous={anonymous} /><div><h2>{sender}</h2><div className="response-meta"><time dateTime={item.submittedAt}>{when(item.submittedAt)}</time><ModeBadge mode={item.mode} /></div>{item.campaignName && <p className="response-source">{item.campaignName}</p>}</div></header>
}

/** The full answers and every action for one response. Shared by the phone dialog and the reader beside the list. */
export function ResponseDetail({ item, onAct, onDone }: { item: InboxItem; onAct?: () => void; onDone: () => void }) {
  const toast = useToast()
  const [pending, start] = useTransition()
  const [confirmBlock, setConfirmBlock] = useState(false)
  const run = (action: (fd: FormData) => Promise<void>, message: string, close = false) => start(async () => {
    if (message) onAct?.()
    const fd = new FormData()
    fd.set('responseId', item.id)
    try {
      await action(fd)
      if (message) toast(message)
      if (close) onDone()
    } catch {
      toast('That did not work. Please try again.', 'error')
    }
  })

  return (
    <>
    <dl className="response-answers">
      {item.answers.length ? item.answers.map(([question, answer], index) => (
        <div key={index} className="grid gap-1">
          <dt className="text-xs font-bold uppercase tracking-[.08em] text-[var(--muted)]">{question || 'Answer'}</dt>
          <dd className="whitespace-pre-wrap break-words text-[15px] leading-6">{answer}</dd>
        </div>
      )) : <p className="text-sm text-[var(--muted)]">No written answer.</p>}
    </dl>

    <div className="response-actions">
      {confirmBlock ? (
        <div className="grid gap-3">
          <p className="text-sm leading-6"><strong>Block this visitor?</strong> Their browser will not be able to send you anything else, and their responses move to Blocked. You can unblock them later from the Blocked list.</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="action-secondary" onClick={() => setConfirmBlock(false)}>Cancel</button>
            <button type="button" disabled={pending} className="action-danger" onClick={() => run(blockSender, 'Visitor blocked. Find them under Blocked.', true)}><Prohibit size={17} />Block visitor</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2" aria-busy={pending}>
          {item.readAt && !item.archived && <button type="button" disabled={pending} className="action-secondary !min-h-10 text-sm" onClick={() => run(markResponseUnread, 'Marked as unread', true)}><EnvelopeSimple size={17} />Mark unread</button>}
          {!item.archived && <button type="button" disabled={pending} className="action-secondary !min-h-10 text-sm" onClick={() => run(archiveResponse, 'Archived', true)}><Archive size={17} />Archive</button>}
          {item.archived && !item.blocked && <button type="button" disabled={pending} className="action-secondary !min-h-10 text-sm" onClick={() => run(unarchiveResponse, 'Moved back to your inbox', true)}><ArrowCounterClockwise size={17} />Unarchive</button>}
          {!item.flagged && <button type="button" disabled={pending} className="action-quiet !min-h-10 text-sm" onClick={() => run(reportResponse, 'Reported. It stays here marked Reported.')}><Flag size={17} />Report</button>}
          {item.blocked
            ? <button type="button" disabled={pending} className="action-quiet !min-h-10 text-sm" onClick={() => run(unblockSender, 'Unblocked. They can respond again.', true)}><Check size={17} />Unblock</button>
            : <button type="button" disabled={pending} className="action-quiet !min-h-10 text-sm" onClick={() => setConfirmBlock(true)}><Prohibit size={17} />Block</button>}
        </div>
      )}
    </div>
    </>
  )
}

/**
 * One inbox response: a compact row that opens a dialog with the full answers and every action.
 * Opening an unread response marks it read. Actions confirm with a toast; Block asks first.
 */
export function ResponseRow({ item, selected = false, onSelect }: { item: InboxItem; selected?: boolean; onSelect?: (item: InboxItem) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [, start] = useTransition()
  const acted = useRef(false)
  const unread = !item.readAt
  // Networking asks for a name first, then an introduction: show the name as the sender and the introduction as the text.
  const { sender, anonymous, excerpt: first } = responsePresentation(item)

  const markRead = () => start(async () => { const fd = new FormData(); fd.set('responseId', item.id); try { await markResponseRead(fd) } catch { /* it stays unread */ } })
  // From the large-screen layout up, a row opens in the reader beside the list; on a phone it opens the dialog.
  const wide = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  function pick() {
    if (wide() && onSelect) { onSelect(item); if (unread) markRead() } else open()
  }
  function open() {
    acted.current = false
    dialog.current?.showModal()
  }
  // Marked read when the dialog closes, not when it opens: in the Unread view the row would
  // otherwise vanish (and take the open dialog with it) the moment it was opened.
  function closed() {
    if (unread && !acted.current) markRead()
  }

  const repeat = repeatOf(item)

  return (
    <li className="response-row" data-selected={selected} data-unread={unread}>
      <button type="button" onClick={pick} aria-pressed={selected} className="response-row-button">
        <PersonAvatar name={sender} anonymous={anonymous} />
        <span className="grid min-w-0 flex-1 gap-1">
          <span className="response-row-first">
            <strong>{sender}</strong>
            <time dateTime={item.submittedAt}>{new Date(item.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' })}</time>
          </span>
          <span className="response-excerpt">{first}</span>
          <span className="response-row-last">
            <ModeBadge mode={item.mode} />
            {item.flagged && <span className="status-draft">Reported</span>}
            {item.blocked && <span className="status-draft">Sender blocked</span>}
            {repeat && <span className="rounded-md border border-[var(--line)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--muted)]" title={`Visitor ${item.visitor} has sent ${item.fromSame} responses`}>{repeat}</span>}
            {unread && <span aria-label="Unread" className="response-unread-dot" />}
          </span>
        </span>
      </button>

      <dialog ref={dialog} onClose={closed} aria-labelledby={titleId} className="w-[min(560px,calc(100%-24px))] rounded-[18px] border border-[var(--line)] bg-[var(--page)] p-0 text-[var(--ink)] shadow-[var(--shadow)] backdrop:bg-[#0d231ab5]">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] p-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-extrabold tracking-[-.03em]">{sender}</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">{modeName(item.mode)} · Visitor {item.visitor} · {when(item.submittedAt)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.flagged && <span className="status-draft">Reported</span>}
              {item.blocked && <span className="status-draft">Sender blocked</span>}
              {repeat && <span className="rounded-md border border-[var(--line)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--muted)]">{repeat}</span>}
            </div>
          </div>
          <button type="button" aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--surface-muted)]" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </div>

        <ResponseDetail item={item} onAct={() => { acted.current = true }} onDone={() => dialog.current?.close()} />
      </dialog>
    </li>
  )
}
