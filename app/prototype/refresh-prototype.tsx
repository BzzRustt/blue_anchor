'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import {
  Archive, ArrowDown, ArrowLeft, ArrowUp, ChartBar,
  CalendarBlank, CaretDown, Check, CheckCircle, ClipboardText, Copy, Desktop, DotsThree,
  DownloadSimple, EnvelopeSimple, Eye, Flag, GearSix, Ghost, Handshake, House,
  IdentificationCard, Info, MagnifyingGlass, MapPin, Moon,
  Plus, Prohibit, QrCode, Scan, ShieldCheck, SlidersHorizontal, Sparkle,
  SquaresFour, Storefront, Sun, UserCircle, UsersThree, X, type Icon,
} from '@phosphor-icons/react'
import heroImage from '@/prototype-assets/scanme-hero-clear-v3.png'
import ownerImage from '@/prototype-assets/scanme-owner.png'
import { modeDescriptions, sampleEvents, sampleMessages, type Message, type PersonalMode, type Screen } from './sample-data'
import s from './refresh.module.css'

type Theme = 'system' | 'light' | 'dark'
type Filter = 'all' | 'unread' | 'archived' | 'blocked'
type ModalKind = 'qr' | 'visitor' | 'new-event' | 'event-details' | 'help' | 'block' | null
const screens: Screen[] = ['website', 'home', 'modes', 'events', 'shop', 'profile']
const navigation: { screen: Screen; label: string; icon: Icon }[] = [
  { screen: 'home', label: 'Home', icon: House },
  { screen: 'modes', label: 'Modes', icon: SquaresFour },
  { screen: 'events', label: 'Events', icon: CalendarBlank },
  { screen: 'shop', label: 'Shop', icon: Storefront },
  { screen: 'profile', label: 'Profile', icon: UserCircle },
]
const modeIcons: Record<PersonalMode, Icon> = { Basic: IdentificationCard, Networking: Handshake, Incognito: Ghost, Creator: Sparkle, Portfolio: ClipboardText }
const initialProfile = { name: 'Miles Adeyemi', role: 'Photographer & creative producer', location: 'London, UK', bio: 'Making space for people, stories and the occasional happy accident. Currently exploring how creativity brings communities together.', handle: 'miles.adeyemi' }

function Brand() {
  return <span className={s.brand}><span className={s.brandMark}><Scan size={21} weight="bold" /></span><span>scanme<span className={s.brandDot}>.</span></span></span>
}

function IconButton({ icon: Glyph, label, onClick, disabled = false, className = '' }: { icon: Icon; label: string; onClick: () => void; disabled?: boolean; className?: string }) {
  return <button type="button" className={`${s.iconButton} ${className}`} aria-label={label} title={label} onClick={onClick} disabled={disabled}><Glyph size={19} /></button>
}

function tabKeys(event: KeyboardEvent<HTMLElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const current = tabs.findIndex(tab => tab === document.activeElement)
  if (current < 0) return
  event.preventDefault()
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
  tabs[index]?.focus()
  tabs[index]?.click()
}

function Dialog({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className={`${s.dialog} ${wide ? s.wideDialog : ''}`} aria-labelledby={titleId} onClose={onClose}>
    <header className={s.dialogHeader}><h2 id={titleId}>{title}</h2><IconButton icon={X} label="Close dialog" onClick={() => dialog.current?.close()} /></header>
    <div className={s.dialogBody}>{children}</div>
  </dialog>
}

export function RefreshPrototype({ qrImage }: { qrImage: string }) {
  const [screen, setScreen] = useState<Screen>('home')
  const [theme, setTheme] = useState<Theme>('system')
  const [messages, setMessages] = useState(sampleMessages)
  const [selectedId, setSelectedId] = useState<number | null>(1)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('all')
  const [compact, setCompact] = useState(false)
  const [mobileReading, setMobileReading] = useState(false)
  const [homeTab, setHomeTab] = useState<'inbox' | 'insights'>('inbox')
  const [sharing, setSharing] = useState(true)
  const [activeMode, setActiveMode] = useState<PersonalMode>('Networking')
  const [pickedMode, setPickedMode] = useState<PersonalMode>('Networking')
  const [modal, setModal] = useState<ModalKind>(null)
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null)
  const [events, setEvents] = useState(sampleEvents)
  const [eventTab, setEventTab] = useState<'organising' | 'attending'>('organising')
  const [eventId, setEventId] = useState(1)
  const [profile, setProfile] = useState(initialProfile)
  const [draftProfile, setDraftProfile] = useState(initialProfile)
  const [joinCode, setJoinCode] = useState('')
  const [eventJoined, setEventJoined] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [siteMode, setSiteMode] = useState<PersonalMode>('Networking')

  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.slice(1)
      if (screens.includes(hash as Screen)) setScreen(hash as Screen)
    }
    const frame = window.requestAnimationFrame(() => {
      readHash()
      try {
        const stored = window.localStorage.getItem('scanme-prototype-theme')
        if (stored === 'light' || stored === 'dark' || stored === 'system') setTheme(stored)
      } catch { /* The preview also works when browser storage is disabled. */ }
    })
    window.addEventListener('hashchange', readHash)
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('hashchange', readHash) }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 7000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function navigate(next: Screen) {
    setScreen(next)
    setMobileReading(false)
    setAppearanceOpen(false)
    window.history.replaceState(null, '', `#${next}`)
  }
  function chooseTheme(next: Theme) {
    setTheme(next)
    try { window.localStorage.setItem('scanme-prototype-theme', next) } catch { /* Optional persistence. */ }
  }
  function notify(text: string, undo?: () => void) { setToast({ text, undo }) }
  function reset() {
    setMessages(sampleMessages); setSelectedId(1); setFilter('all'); setQuery(''); setSource('all')
    setSharing(true); setActiveMode('Networking'); setPickedMode('Networking'); setEvents(sampleEvents)
    setProfile(initialProfile); setDraftProfile(initialProfile); setEventJoined(false); setHomeTab('inbox')
    setCompact(false); setMobileReading(false); setEventTab('organising'); setSiteMode('Networking')
    notify('Sample account reset.')
  }

  const unread = messages.filter(m => !m.read && !m.archived && !m.blocked).length
  const openCount = messages.filter(m => !m.archived && !m.blocked).length
  const selected = messages.find(m => m.id === selectedId)
  const filtered = messages.filter(m => {
    const inFolder = filter === 'archived' ? m.archived && !m.blocked : filter === 'blocked' ? m.blocked : !m.archived && !m.blocked && (filter !== 'unread' || !m.read)
    return inFolder && (source === 'all' || m.mode === source) && `${m.name} ${m.note} ${m.answer} ${m.visitor}`.toLowerCase().includes(query.toLowerCase())
  })
  const selectedIndex = filtered.findIndex(m => m.id === selectedId)
  const selectedEvent = events.find(e => e.id === eventId)
  const ActiveModeIcon = modeIcons[activeMode]

  function selectMessage(item: Message) {
    setSelectedId(item.id); setMobileReading(true)
    setMessages(prev => prev.map(m => m.id === item.id ? { ...m, read: true } : m))
  }
  function changeMessage(id: number, patch: Partial<Message>, text: string) {
    const previous = messages.find(m => m.id === id)
    setMessages(prev => prev.map(m => m.id === id ? { ...m, ...patch } : m))
    if (patch.archived !== undefined || patch.blocked !== undefined) {
      const next = filtered.find(m => m.id !== id)
      setSelectedId(next?.id ?? null); setMobileReading(false)
    }
    notify(text, previous ? () => { setMessages(prev => prev.map(m => m.id === id ? previous : m)); setSelectedId(id); setToast(null) } : undefined)
  }
  function stepMessage(direction: number) {
    const next = filtered[selectedIndex < 0 && direction > 0 ? 0 : selectedIndex + direction]
    if (next) selectMessage(next)
  }
  function inboxKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'j' || event.key === 'k') { event.preventDefault(); stepMessage(event.key === 'j' ? 1 : -1) }
  }
  async function copy(value: string, success: string) {
    try { await navigator.clipboard.writeText(value); notify(success) }
    catch { notify('Clipboard unavailable. Select and copy the text directly.') }
  }
  function createEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    const rawDate = String(fd.get('date'))
    const date = new Date(`${rawDate}T12:00:00`)
    setEvents(prev => [{ id: Date.now(), name: String(fd.get('name')).trim(), location: String(fd.get('venue')).trim(), date: `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · Time to be confirmed`, month: date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(), day: String(date.getDate()), guests: 0, status: 'Draft' }, ...prev])
    setModal(null); navigate('events'); setEventTab('organising'); notify('Event draft created in the sample account.')
  }

  const themeChoices: { key: Theme; label: string; icon: Icon }[] = [{ key: 'light', label: 'Light', icon: Sun }, { key: 'dark', label: 'Dark', icon: Moon }, { key: 'system', label: 'System', icon: Desktop }]
  const themeControl = <div className={s.themeControl} aria-label="Preview appearance">{themeChoices.map(({ key, label, icon: Glyph }) => <button type="button" key={key} title={`${label} appearance`} aria-label={`${label} appearance`} aria-pressed={theme === key} onClick={() => chooseTheme(key)}><Glyph size={17} /><span>{label}</span></button>)}</div>

  return <div className={s.prototype} data-ui-theme={theme} data-scanme-refresh="true">
    <a className={s.skipLink} href="#refresh-content">Skip to content</a>
    <div className={s.previewBar}>
      <div className={s.previewLabel}><span className={s.previewBadge}>Design preview</span><span>Sample account</span></div>
      <div className={s.surfaceControl} aria-label="Preview surface"><button type="button" aria-pressed={screen === 'website'} onClick={() => navigate('website')}>Website</button><button type="button" aria-pressed={screen !== 'website'} onClick={() => navigate('home')}>Workspace</button></div>
      <div className={s.previewActions}>{themeControl}<button type="button" className={s.resetButton} onClick={reset}>Reset demo</button></div>
    </div>

    {screen === 'website' ? <div className={s.website}>
      <header className={s.siteHeader}><button type="button" className={s.brandButton} aria-label="ScanMe home" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}><Brand /></button><nav aria-label="Website"><a href="#events">For events</a><a href="#keepsake">For you</a><a href="#refresh-how">How it works</a><a href="/plans" target="_blank" rel="noreferrer">Plans</a><button type="button" onClick={() => navigate('home')}>Log in</button></nav><button type="button" className={s.primaryButton} onClick={() => { navigate('events'); setModal('new-event') }}>Create an event</button></header>
      <main id="refresh-content">
        <section className={s.hero} id="events">
          <div className={s.heroCopy}><p className={s.eyebrow}>A better way to meet</p><h1>Good connections.<br /><span>Less guesswork.</span></h1><p>Give every guest a way to be seen, and every conversation a place to start.</p><div className={s.heroActions}><button type="button" className={s.primaryButton} onClick={() => { navigate('events'); setModal('new-event') }}>Create an event</button><a href="#refresh-how" className={s.textButton}>See how it works</a></div></div>
          <div className={s.heroPhoto}><Image src={heroImage} alt="A guest scanning a personal QR code at a bright gallery gathering" fill sizes="(max-width: 760px) 100vw, 54vw" preload className={s.coverImage} /></div>
        </section>
        <section className={s.howSection} id="refresh-how"><div className={s.sectionIntro}><h2>Less admin. More introductions.</h2><p>From your first guest to the last conversation, keep it simple.</p></div><div className={s.steps}>{[{ icon: CalendarBlank, title: 'Set the scene', text: 'Create your event and choose the questions that help people connect.' }, { icon: IdentificationCard, title: 'Give everyone a tag', text: 'Print numbered badges with a QR code. Keep a few spare for walk-ups.' }, { icon: UsersThree, title: 'Let the room connect', text: 'Guests scan, add their card and introduce themselves. No account needed.' }].map(({ icon: Glyph, title, text }) => <article key={title}><span className={s.stepIcon}><Glyph size={26} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
        <section className={s.personalSection} id="keepsake"><div className={s.personalPhoto}><Image src={ownerImage} alt="A creative wearing a permanent QR code on his jacket" fill sizes="(max-width: 760px) 100vw, 40vw" className={s.coverImage} /></div><div className={s.personalCopy}><p className={s.eyebrow}>Beyond the event</p><h2>One code.<br />Every side of you.</h2><p>Your permanent QR can introduce you, showcase your work or collect a little honest feedback. Change the experience whenever you like.</p><div className={s.modePills} aria-label="Explore personal modes">{(Object.keys(modeDescriptions) as PersonalMode[]).map(mode => <button type="button" key={mode} aria-pressed={siteMode === mode} onClick={() => setSiteMode(mode)}>{mode}</button>)}</div><div className={s.siteModeDetail} aria-live="polite"><strong>{modeDescriptions[siteMode].body}</strong><p>{modeDescriptions[siteMode].detail}</p></div><button type="button" className={s.textButton} onClick={() => { navigate('modes'); setPickedMode(siteMode) }}>Explore your personal code</button></div></section>
      </main><footer className={s.siteFooter}><Brand /><p>Make room for the next hello.</p><span><ShieldCheck size={16} /> Private messages. Your choice of what to share.</span></footer>
    </div> : <div className={s.workspace}>
      <aside className={s.sidebar}>
        <button type="button" className={s.brandButton} onClick={() => navigate('website')} aria-label="View ScanMe website"><Brand /></button>
        <div className={s.workspaceLabel}>Your workspace</div>
        <nav className={s.navigation} aria-label="Workspace">{navigation.map(({ screen: key, label, icon: Glyph }) => <button type="button" key={key} aria-current={screen === key ? 'page' : undefined} onClick={() => navigate(key)}><Glyph size={20} weight={screen === key ? 'fill' : 'regular'} /><span>{label}</span>{key === 'home' && unread > 0 && <span className={s.navCount} aria-label={`${unread} unread`}>{unread}</span>}</button>)}</nav>
        <div className={s.sidebarBottom}><button type="button" className={s.helpButton} onClick={() => setModal('help')}><Info size={19} /> A little help</button><button type="button" className={s.accountButton} onClick={() => navigate('profile')}><Image src={ownerImage} width={37} height={37} alt="" className={s.accountPhoto} /><span><strong>{profile.name}</strong><small>Personal workspace <span className={s.tinyPro}>PRO</span></small></span></button></div>
      </aside>

      <div className={s.workspaceBody}>
        <header className={s.workspaceHeader}><span className={s.breadcrumb}><span>Workspace</span><span className={s.crumbSlash}>/</span>{navigation.find(n => n.screen === screen)?.label}</span><button type="button" className={s.mobileBrand} onClick={() => navigate('website')} aria-label="View ScanMe website"><Brand /></button><div className={s.headerActions}><span className={s.savedLabel}><CheckCircle size={14} /> Sample workspace</span><div className={s.appearanceWrapper}><IconButton icon={GearSix} label="Appearance settings" onClick={() => setAppearanceOpen(!appearanceOpen)} />{appearanceOpen && <div className={s.appearancePanel}><strong>Appearance</strong><p>Choose what feels right for you.</p>{themeControl}</div>}</div><button type="button" className={s.headerAvatar} aria-label="Your profile" onClick={() => navigate('profile')}>MA</button></div></header>
        <main className={`${s.main} ${screen === 'home' ? s.homeMain : ''}`} id="refresh-content">
          {screen === 'home' && <>
            <div className={s.pageHeading}><div><h1>Good to see you, {profile.name.split(' ')[0]}<span className={s.headingDot}>.</span></h1><p>Your next connection could be right here.</p></div><div className={s.headingRight}><div className={s.miniStat}><strong>{unread}</strong><span>unread</span></div><div className={s.miniStat}><strong>148</strong><span>visits this month</span></div><button type="button" className={s.primaryButton} onClick={() => setModal('qr')}><QrCode size={18} /> Show my QR</button></div></div>
            <section className={s.codeRibbon} aria-label="Personal QR status"><span className={s.ribbonIcon}><ActiveModeIcon size={22} /></span><div><strong>{activeMode} is {sharing ? 'live' : 'paused'}</strong><span>{sharing ? ({ Basic: 'Your QR opens your personal introduction.', Networking: 'Your QR opens your professional introduction.', Incognito: 'Collect feedback without showing your identity.', Creator: 'Your QR opens your latest work and links.', Portfolio: 'Your QR opens your selected projects.' })[activeMode] : 'Visitors see an unavailable page until you resume.'}</span></div><button type="button" className={s.ribbonMode} onClick={() => navigate('modes')}>Change Mode <SquaresFour size={16} /></button><span className={s.ribbonDivider} /><button type="button" className={s.sharingControl} role="switch" aria-checked={sharing} aria-label="Personal QR sharing" onClick={() => { setSharing(!sharing); notify(sharing ? 'Sharing paused in the preview.' : 'Sharing resumed in the preview.') }}><span className={s.switchTrack}><span /></span><span>{sharing ? 'Sharing on' : 'Paused'}</span></button></section>
            <div className={s.homeTabs}><div role="tablist" aria-label="Home sections" onKeyDown={tabKeys}><button type="button" role="tab" tabIndex={homeTab === 'inbox' ? 0 : -1} id="refresh-inbox-tab" aria-controls="refresh-inbox-panel" aria-selected={homeTab === 'inbox'} onClick={() => setHomeTab('inbox')}><EnvelopeSimple size={18} /> Personal inbox <span>{openCount}</span></button><button type="button" role="tab" tabIndex={homeTab === 'insights' ? 0 : -1} id="refresh-insights-tab" aria-controls="refresh-insights-panel" aria-selected={homeTab === 'insights'} onClick={() => setHomeTab('insights')}><ChartBar size={18} /> Insights</button></div>{homeTab === 'inbox' && <button type="button" className={s.densityButton} aria-pressed={compact} onClick={() => setCompact(!compact)}><SlidersHorizontal size={16} /><span>{compact ? 'Compact' : 'Comfortable'}</span></button>}</div>
            {homeTab === 'inbox' ? <section className={s.inbox} data-reading={mobileReading} data-compact={compact} onKeyDown={inboxKeys} role="tabpanel" id="refresh-inbox-panel" aria-labelledby="refresh-inbox-tab">
              <div className={s.messageListPane}>
                <div className={s.listTools}><label className={s.searchField}><MagnifyingGlass size={17} /><span className={s.srOnly}>Search responses</span><input type="search" placeholder="Search responses…" value={query} onChange={e => { setQuery(e.target.value); setSelectedId(null) }} />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={15} /></button>}</label><div className={s.filterRow}><label><span className={s.srOnly}>Response folder</span><select value={filter} onChange={e => { setFilter(e.target.value as Filter); setMobileReading(false); setSelectedId(null) }}><option value="all">All responses ({openCount})</option><option value="unread">Unread ({unread})</option><option value="archived">Archived ({messages.filter(m => m.archived && !m.blocked).length})</option><option value="blocked">Blocked ({messages.filter(m => m.blocked).length})</option></select><CaretDown size={12} /></label><label><span className={s.srOnly}>Filter by Mode</span><select value={source} onChange={e => { setSource(e.target.value); setSelectedId(null) }}><option value="all">All Modes</option>{Object.keys(modeDescriptions).map(mode => <option key={mode}>{mode}</option>)}</select></label></div></div>
                <ul className={s.messageList} aria-label="Responses">{filtered.map(item => { const Glyph = modeIcons[item.mode]; return <li key={item.id}><button type="button" className={s.messageRow} data-selected={item.id === selectedId} data-unread={!item.read} aria-pressed={item.id === selectedId} onClick={() => selectMessage(item)}><span className={s.messageAvatar} data-anonymous={!item.contact}>{item.contact ? item.initials : <Ghost size={19} />}</span><span className={s.messageSummary}><span className={s.messageTop}><strong>{item.name}</strong><time>{item.time}</time></span><span className={s.messageExcerpt}>{item.note}</span><span className={s.messageMeta}><Glyph size={12} /> {item.mode}{item.reported && <span> · Reported</span>}{!item.read && <span className={s.unreadDot} aria-label="Unread" />}</span></span></button></li> })}</ul>
                {filtered.length === 0 && <div className={s.emptyList}><EnvelopeSimple size={30} /><h3>{query ? 'No matches just yet' : filter === 'unread' ? 'All caught up' : 'Nothing here yet'}</h3><p>{query ? 'Try a name, a phrase or another Mode.' : filter === 'unread' ? 'You’ve read every new response.' : 'Responses in this folder will appear here.'}</p>{(query || source !== 'all') && <button type="button" className={s.secondaryButton} onClick={() => { setQuery(''); setSource('all') }}>Clear filters</button>}</div>}
                <div className={s.listFooter}><span>{filtered.length} {filtered.length === 1 ? 'response' : 'responses'}</span><button type="button" disabled={!unread} onClick={() => { setMessages(prev => prev.map(m => !m.blocked && !m.archived ? { ...m, read: true } : m)); notify('All inbox responses marked as read.') }}><Check size={14} /> Mark all read</button></div>
              </div>
              <article className={s.reader} aria-label="Selected response">
                {selected ? <><header className={s.readerToolbar}><div><IconButton icon={ArrowLeft} label="Back to responses" className={s.mobileBack} onClick={() => setMobileReading(false)} /><span className={s.readerFolder}>Personal response</span></div><div><span className={s.readerPosition}>{selectedIndex >= 0 ? `${selectedIndex + 1} of ${filtered.length}` : 'Selected'}</span><IconButton icon={ArrowUp} label="Previous response (K)" disabled={selectedIndex <= 0} onClick={() => stepMessage(-1)} /><IconButton icon={ArrowDown} label="Next response (J)" disabled={!filtered.length || selectedIndex >= filtered.length - 1} onClick={() => stepMessage(1)} /></div></header><div className={s.readerScroll}>
                  <div className={s.senderHeader}><span className={s.largeAvatar}>{selected.contact ? selected.initials : <Ghost size={26} />}</span><div><h2>{selected.name}</h2><p>{selected.date}<span>Visitor {selected.visitor}</span></p></div></div>
                  <div className={s.responseContext}><span><span className={s.contextIcon}><ActiveModeGlyph mode={selected.mode} /></span><strong>{selected.mode}</strong> Mode</span><span><ShieldCheck size={14} /> Only you can see this</span></div>
                  <dl className={s.responseContent}><div><dt>{selected.question}</dt><dd>{selected.answer}</dd></div><div><dt>Personal note</dt><dd className={s.personalNote}>{selected.note}</dd></div></dl>
                  {selected.contact && <div className={s.contactCard}><EnvelopeSimple size={19} /><div><span>Contact shared with you</span><strong>{selected.contact}</strong></div><IconButton icon={Copy} label="Copy visitor contact" onClick={() => copy(selected.contact!, 'Contact copied.')} /></div>}
                  {selected.reported && <p className={s.reportNotice}><Flag size={15} /> Reported for review in this preview.</p>}
                  <p className={s.responseFootnote}>{selected.contact ? 'Use the contact they shared to continue the conversation.' : 'This visitor chose to leave a response without contact details.'}</p>
                </div><footer className={s.readerActions}><button type="button" className={s.secondaryButton} onClick={() => selected.blocked ? changeMessage(selected.id, { blocked: false }, 'Visitor unblocked.') : changeMessage(selected.id, { archived: !selected.archived }, selected.archived ? 'Moved back to your inbox.' : 'Response archived.')}>{selected.blocked ? <Prohibit size={17} /> : <Archive size={17} />}{selected.blocked ? 'Unblock visitor' : selected.archived ? 'Unarchive' : 'Archive'}</button><button type="button" className={s.textButton} onClick={() => changeMessage(selected.id, { read: !selected.read }, selected.read ? 'Marked as unread.' : 'Marked as read.')}><EnvelopeSimple size={17} /><span>{selected.read ? 'Mark unread' : 'Mark read'}</span></button><details key={selected.id} className={s.moreMenu}><summary aria-label="More response actions" title="More response actions"><DotsThree size={23} /></summary><div><button type="button" disabled={selected.reported} onClick={() => changeMessage(selected.id, { reported: true }, 'Response reported in this preview.')}><Flag size={16} />{selected.reported ? 'Reported' : 'Report response'}</button><button type="button" onClick={() => selected.blocked ? changeMessage(selected.id, { blocked: false }, 'Visitor unblocked.') : setModal('block')}><Prohibit size={16} />{selected.blocked ? 'Unblock visitor' : 'Block visitor'}</button></div></details></footer></> : <div className={s.emptyReader}><EnvelopeSimple size={36} /><h2>A little room to connect.</h2><p>Select a response to read the full story.</p><span>Use J and K to move between responses.</span></div>}
              </article>
            </section> : <section role="tabpanel" id="refresh-insights-panel" aria-labelledby="refresh-insights-tab" className={s.insights}><div className={s.insightsHeading}><div><h2>A little perspective.</h2><p>Activity on your personal QR, 22–28 November. Sample data.</p></div><span className={s.outlineBadge}>Last 7 days</span></div><div className={s.metricGrid}>{[['Profile visits', '148', 'People opening your page'], ['Responses', '8', 'Introductions and feedback'], ['Link clicks', '46', 'Visits to your chosen links'], ['Response rate', '5.4%', 'Responses divided by visits']].map(([label, value, note]) => <article key={label}><p>{label}</p><strong>{value}</strong><span>{note}</span></article>)}</div><div className={s.chartCard}><div><h3>Every visit is a possibility</h3><p>Profile visits by day</p></div><div className={s.chart} role="img" aria-label="Sample visits: Sunday 12, Monday 18, Tuesday 15, Wednesday 26, Thursday 21, Friday 32, Saturday 24">{[12, 18, 15, 26, 21, 32, 24].map((value, index) => <div key={index}><span>{value}</span><div style={{ height: `${value / 32 * 100}%` }} /><small>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index]}</small></div>)}</div></div></section>}
          </>}

          {screen === 'modes' && <>
            <PageHeading title="One code. Your kind of hello." body="Choose what people see when they scan. Your QR stays the same." action={<button type="button" className={s.secondaryButton} onClick={() => setModal('qr')}><QrCode size={18} /> Show my QR</button>} />
            <div className={s.modeLayout}><section className={s.modePicker} aria-label="Choose a Mode">{(Object.entries(modeDescriptions) as [PersonalMode, typeof modeDescriptions[PersonalMode]][]).map(([mode, description]) => { const Glyph = modeIcons[mode]; return <button type="button" key={mode} className={s.modeOption} data-selected={pickedMode === mode} aria-pressed={pickedMode === mode} onClick={() => setPickedMode(mode)}><span className={s.modeOptionIcon}><Glyph size={24} /></span><span><strong>{mode}{description.pro && <span className={s.smallBadge}>Pro</span>}</strong><span>{description.body}</span></span>{mode === activeMode ? <span className={s.liveBadge}><span /> Live</span> : null}</button> })}</section><section className={s.modePreview}><div className={s.panelHeading}><h2>{pickedMode} Mode</h2><span className={s.outlineBadge}>Visitor preview</span></div><VisitorCard mode={pickedMode} profile={profile} /><p className={s.modeExplanation}>{modeDescriptions[pickedMode].detail}</p><button type="button" className={s.primaryButton} disabled={pickedMode === activeMode} onClick={() => { setActiveMode(pickedMode); notify(`${pickedMode} Mode selected. Your sample QR stays the same.`) }}>{pickedMode === activeMode ? <><CheckCircle size={18} /> Currently active</> : <>Use {pickedMode}</>}</button><p className={s.smallHint}>Switching Mode keeps your sharing preference.</p></section></div>
          </>}

          {screen === 'events' && <>
            <PageHeading title="Bring the right people together." body="A little structure for a room full of possibilities." action={<button type="button" className={s.primaryButton} onClick={() => setModal('new-event')}><Plus size={18} /> Create an event</button>} />
            <form className={s.joinBar} onSubmit={e => { e.preventDefault(); setEventJoined(true); setEventTab('attending'); notify('Joined the sample event. Your attendee card is ready to preview.') }}><CalendarBlank size={23} /><div><strong>Already have an invitation?</strong><span>Join with an event link or access code.</span></div><label><span className={s.srOnly}>Event link or access code</span><input required value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="Event link or code" maxLength={200} /></label><button type="submit" className={s.secondaryButton}>Join event</button></form>
            <div className={s.simpleTabs} role="tablist" aria-label="Your events" onKeyDown={tabKeys}><button type="button" role="tab" tabIndex={eventTab === 'organising' ? 0 : -1} id="organising-tab" aria-selected={eventTab === 'organising'} aria-controls="events-panel" onClick={() => setEventTab('organising')}>Organising <span>{events.length}</span></button><button type="button" role="tab" tabIndex={eventTab === 'attending' ? 0 : -1} id="attending-tab" aria-selected={eventTab === 'attending'} aria-controls="events-panel" onClick={() => setEventTab('attending')}>Attending <span>{eventJoined ? 1 : 0}</span></button></div>
            <section className={s.eventList} role="tabpanel" id="events-panel" aria-labelledby={eventTab === 'organising' ? 'organising-tab' : 'attending-tab'}>{eventTab === 'organising' ? events.map(event => <button type="button" key={event.id} className={s.eventRow} onClick={() => { setEventId(event.id); setModal('event-details') }}><span className={s.dateTile}><small>{event.month}</small><strong>{event.day}</strong></span><span className={s.eventDescription}><strong>{event.name}</strong><span>{event.date}</span><span><MapPin size={13} /> {event.location}</span></span><span className={event.status === 'Upcoming' ? s.liveBadge : s.outlineBadge}>{event.status === 'Upcoming' && <span />}{event.status}</span><span className={s.eventGuests}><UsersThree size={17} />{event.guests} guests</span></button>) : eventJoined ? <button type="button" className={s.eventRow} onClick={() => setModal('visitor')}><span className={s.dateTile}><small>DEC</small><strong>12</strong></span><span className={s.eventDescription}><strong>South London creative exchange</strong><span>Your sample attendee card is ready.</span></span><span className={s.liveBadge}>Joined</span></button> : <div className={s.emptySection}><CalendarBlank size={34} /><h2>Your next event starts here.</h2><p>Enter an invitation link or access code above to join.</p></div>}</section>
            <div className={s.quietCallout}><ShieldCheck size={20} /><p>Guests control their own cards. Contact details stay private, and event cards close 48 hours after the event.</p></div>
          </>}

          {screen === 'shop' && <>
            <PageHeading title="Take your hello into the world." body="A few ways to carry your permanent code. Product preview only." />
            <div className={s.shopGrid}>{[{ name: 'Code cards', image: 'code-cards.webp', text: 'A considered introduction, ready to hand over.' }, { name: 'The code shirt', image: 'code-shirt.webp', text: 'For the conversations you didn’t plan.' }, { name: 'Patch kit', image: 'patch-kit.webp', text: 'Your code, on something that’s already you.' }, { name: 'Event badges', image: 'event-badges.webp', text: 'A name, a number and a place to start.' }].map(product => <article className={s.productCard} key={product.name}><div><Image src={`/images/shop/${product.image}`} alt={product.name} fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 45vw, 25vw" className={s.coverImage} /></div><h2>{product.name}</h2><p>{product.text}</p><button type="button" className={s.textButton} onClick={() => notify(`${product.name}: interest noted for this preview session.`)}>I’m interested</button></article>)}</div><p className={s.shopNote}><Info size={17} /> Orders and payments are not connected. Your interest stays in this preview.</p>
          </>}

          {screen === 'profile' && <>
            <PageHeading title="A little more you." body="Your introduction, your details, your choice of what to share." action={<button type="button" className={s.secondaryButton} onClick={() => setModal('visitor')}><Eye size={18} /> Visitor preview</button>} />
            <div className={s.profileLayout}><form className={s.profileForm} onSubmit={e => { e.preventDefault(); setProfile(draftProfile); notify('Profile saved in this preview.') }}><div className={s.profileIdentity}><Image src={ownerImage} alt="Sample profile portrait" width={64} height={64} className={s.profilePhoto} /><div><h2>Your personal profile</h2><p>This introduction appears in the Modes you choose.</p></div><span className={s.outlineBadge}>Pro account</span></div><div className={s.formGrid}>{[{ key: 'name', label: 'Full name' }, { key: 'role', label: 'Role / what you do' }, { key: 'location', label: 'Location' }, { key: 'handle', label: 'Nickname' }].map(({ key, label }) => <label key={key} className={s.field}><span>{label}</span><input required={key === 'name'} maxLength={100} value={draftProfile[key as keyof typeof initialProfile]} onChange={e => setDraftProfile({ ...draftProfile, [key]: e.target.value })} />{key === 'handle' && <small>Your memorable ScanMe name.</small>}</label>)}</div><label className={s.field}><span>A short introduction</span><textarea maxLength={280} rows={4} value={draftProfile.bio} onChange={e => setDraftProfile({ ...draftProfile, bio: e.target.value })} /><small>{draftProfile.bio.length}/280 characters</small></label><div className={s.formFooter}><span>Saved only in this preview session.</span><button type="submit" className={s.primaryButton}><Check size={17} /> Save profile</button></div></form><aside className={s.profileAside}><h2>Looking good from the other side.</h2><p>A preview of your personal introduction.</p><VisitorCard mode={activeMode} profile={draftProfile} compact /><div className={s.quietCallout}><ShieldCheck size={19} /><p>Each Mode controls which parts of your profile are visible.</p></div></aside></div>
          </>}
        </main>
      </div>
      <nav className={s.mobileNavigation} aria-label="Mobile workspace">{navigation.map(({ screen: key, label, icon: Glyph }) => <button type="button" key={key} aria-current={screen === key ? 'page' : undefined} onClick={() => navigate(key)}><span><Glyph size={21} weight={screen === key ? 'fill' : 'regular'} />{key === 'home' && unread > 0 && <small>{unread}</small>}</span>{label}</button>)}</nav>
    </div>}

    {modal && <Dialog key={modal} title={{ qr: 'Your next hello starts here.', visitor: 'What your visitors see', 'new-event': 'Create an event', 'event-details': selectedEvent?.name ?? 'Your event', help: 'Make yourself at home.', block: 'Block this visitor?' }[modal]} onClose={() => setModal(null)} wide={modal === 'event-details'}>
      {modal === 'qr' && <div className={s.qrDialog}><p>One permanent code. Whatever you’re sharing today.</p><div className={s.qrPaper}><Image src={qrImage} alt="Sample ScanMe QR code" width={240} height={240} unoptimized /><strong>{profile.name}</strong><span>{activeMode} Mode</span></div><span className={s.demoNotice}>Sample QR for design review</span><a className={s.primaryButton} href={qrImage} download="scanme-sample-qr.png"><DownloadSimple size={18} /> Download sample QR</a><p className={s.smallHint}>This QR encodes a reserved .example address. It does not open a real profile.</p></div>}
      {modal === 'visitor' && <><VisitorCard mode={activeMode} profile={profile} /><p className={s.smallHint}>Visual preview. Visitor responses are disabled in this prototype.</p></>}
      {modal === 'new-event' && <form onSubmit={createEvent} className={s.dialogForm}><p>Start with the basics. You can shape the details next.</p><label className={s.field}><span>Event name</span><input name="name" required maxLength={100} placeholder="A name that brings people together" /></label><label className={s.field}><span>Date</span><input name="date" type="date" required defaultValue="2026-12-12" /></label><label className={s.field}><span>Venue</span><input name="venue" required maxLength={160} placeholder="Where’s it happening?" /></label><p className={s.smallHint}>Creates a local sample draft. No invitations or payments.</p><button type="submit" className={s.primaryButton}>Create draft</button></form>}
      {modal === 'event-details' && selectedEvent && <div className={s.eventDetail}><div className={s.eventDetailMeta}><span className={s.outlineBadge}>{selectedEvent.status}</span><span>{selectedEvent.date}</span><span><MapPin size={15} /> {selectedEvent.location}</span></div><div className={s.eventDetailStats}><div><strong>{selectedEvent.guests}</strong><span>Tags issued</span></div><div><strong>{selectedEvent.guests ? Math.round(selectedEvent.guests * .76) : 0}</strong><span>Cards completed</span></div><div><strong>{selectedEvent.status === 'Draft' ? 'Draft' : 'Ready'}</strong><span>Badge sheet</span></div></div><div className={s.quietCallout}><IdentificationCard size={23} /><p>Numbered tags help people find each other. Each guest adds and controls their own card.</p></div><div className={s.dialogActions}><button type="button" className={s.secondaryButton} onClick={() => { const csv = 'Tag,Name\n001,Imani Okafor\n002,Rafael Costa\n003,Leila Haddad\n'; const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'scanme-sample-roster.csv'; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); notify('Sample roster downloaded.') }}><DownloadSimple size={17} /> Sample roster</button><button type="button" className={s.primaryButton} onClick={() => setModal('visitor')}><Eye size={17} /> Preview a card</button></div></div>}
      {modal === 'help' && <div className={s.helpContent}><p>This is a working design exploration with a fictional account. Try the inbox, switch Modes, create an event draft or edit your profile.</p><ul><li>Choose light, dark or system appearance in the top bar.</li><li>Open a response, archive it, mark it unread or use J/K to move.</li><li>Use Website to see the public-facing design.</li><li>Reset demo restores the sample content.</li></ul><p>Everything stays in this preview. Only your theme preference is remembered.</p></div>}
      {modal === 'block' && selected && <div className={s.helpContent}><p>Responses from Visitor {selected.visitor} will move to Blocked in this sample account. You can unblock them from that folder.</p><div className={s.dialogActions}><button type="button" className={s.secondaryButton} onClick={() => setModal(null)}>Cancel</button><button type="button" className={s.primaryButton} onClick={() => { changeMessage(selected.id, { blocked: true }, 'Visitor blocked in this preview.'); setModal(null) }}><Prohibit size={17} /> Block visitor</button></div></div>}
    </Dialog>}
    {toast && <div className={s.toast} role="status"><CheckCircle size={19} /><span>{toast.text}</span>{toast.undo && <button type="button" onClick={toast.undo}>Undo</button>}<IconButton icon={X} label="Dismiss notification" onClick={() => setToast(null)} /></div>}
  </div>
}

function PageHeading({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className={s.pageHeading}><div><h1>{title}</h1><p>{body}</p></div>{action}</div>
}

function ActiveModeGlyph({ mode }: { mode: PersonalMode }) { const Glyph = modeIcons[mode]; return <Glyph size={16} /> }

function VisitorCard({ mode, profile, compact = false }: { mode: PersonalMode; profile: typeof initialProfile; compact?: boolean }) {
  const incognito = mode === 'Incognito'
  return <div className={`${s.visitorCard} ${compact ? s.compactVisitor : ''}`}>
    <div className={s.visitorBanner}><span>scanme.</span><ActiveModeGlyph mode={mode} /></div>
    <div className={s.visitorBody}>{incognito ? <span className={s.incognitoAvatar}><Ghost size={30} /></span> : <Image src={ownerImage} width={76} height={76} alt="" className={s.visitorPhoto} />}<h3>{incognito ? 'A space for your honest thoughts.' : profile.name}</h3>{!incognito && <><p className={s.visitorRole}>{profile.role}</p><p>{profile.bio}</p></>}{mode === 'Networking' && <div className={s.visitorLooking}><strong>Let’s connect over</strong><span>Community projects, photography and new ideas.</span></div>}{mode === 'Creator' && <div className={s.visitorLooking}><strong>From the studio</strong><span>A new print collection exploring everyday belonging.</span></div>}{mode === 'Portfolio' && <div className={s.visitorLooking}><strong>Selected work</strong><span>Portraits of belonging · Community in focus · Open doors</span></div>}<div className={s.visitorPrompt}><span>{incognito ? 'How was the experience?' : mode === 'Networking' ? 'What should I remember about you?' : mode === 'Portfolio' ? 'Have a project in mind?' : mode === 'Creator' ? 'What would you like to see next?' : 'What brought you here?'}</span><div>Your response goes here…</div><span className={s.visitorSubmit}>Say hello</span></div><span className={s.visitorPrivacy}><ShieldCheck size={13} /> A private response. No account needed.</span></div>
  </div>
}
