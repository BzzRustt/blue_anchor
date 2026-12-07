(() => {
  'use strict'
  const { icons, images } = globalThis.MOBILE_ASSETS
  const $ = selector => document.querySelector(selector)
  const icon = name => icons[name] || ''
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]))
  const initials = name => name.split(' ').map(word => word[0]).join('').slice(0, 2)
  const avatar = (name, tone = '', large = false) => `<span class="avatar ${large ? 'large' : ''}" data-tone="${tone}">${escape(initials(name))}</span>`
  const chevron = () => icon('CaretRight')
  const button = (action, label, symbol, cls = '') => `<button type="button" class="btn ${cls}" data-action="${action}">${symbol ? icon(symbol) : ''}${label}</button>`
  const linkRow = (href, title, subtitle, symbol, tone = '') => `<a class="list-action" href="#/${href}"><span class="line-icon ${tone}">${icon(symbol)}</span><span class="grow"><strong>${title}</strong>${subtitle ? `<small>${subtitle}</small>` : ''}</span>${chevron()}</a>`
  const actionRow = (action, title, subtitle, symbol, tone = '') => `<button type="button" class="list-action" data-action="${action}"><span class="line-icon ${tone}">${icon(symbol)}</span><span class="grow"><strong>${title}</strong>${subtitle ? `<small>${subtitle}</small>` : ''}</span>${chevron()}</button>`
  const modes = [
    { id: 'networking', title: 'Networking', note: 'Make the next connection.', icon: 'Handshake', tone: 'purple', prompt: 'Write a short introduction', fact: 'Speakers, sponsors and good conversations' },
    { id: 'basic', title: 'Basic', note: 'A simple hello, with less to share.', icon: 'IdentificationCard', tone: 'blue', prompt: 'Leave a little note', fact: 'A name and a friendly hello' },
    { id: 'incognito', title: 'Incognito', note: 'A conversation without your identity.', icon: 'Ghost', tone: '', prompt: 'Say something anonymously', fact: 'Your identity stays hidden' },
    { id: 'creator', title: 'Creator', note: 'Keep your audience close.', icon: 'Sparkle', tone: '', prompt: 'What would you like to see next?', fact: 'Community, design and building in public' },
    { id: 'portfolio', title: 'Portfolio', note: 'Your work. Its next opportunity.', icon: 'Briefcase', tone: 'coral', prompt: 'Tell me about your project', fact: 'Brand partnerships and creative projects' },
  ]
  const messages = [
    { id: 'grace', name: 'Grace Reid', time: '10:42', date: 'Today', tone: 'coral', mode: 'networking', unread: true, saved: false, archived: false, text: 'Loved your talk on community building. I run a small climate meetup and would love to swap notes.', contact: 'grace.reid@example.com' },
    { id: 'vik', name: 'Vik Chen', time: '09:18', date: 'Today', tone: 'blue', mode: 'networking', unread: true, saved: false, archived: false, text: 'Fellow organiser here. Could we compare sponsor decks some time? I think there is a lot we can learn from each other.', contact: 'vik.chen@example.com' },
    { id: 'visitor', name: 'Visitor 76C', time: '08:56', date: 'Today', tone: '', mode: 'basic', unread: true, saved: false, archived: false, text: 'Great energy at Design Night. Thanks for making everyone feel welcome!', contact: '' },
    { id: 'wren', name: 'Wren Hughes', time: 'Yesterday', date: 'Earlier', tone: 'purple', mode: 'networking', unread: false, saved: true, archived: false, text: 'I am a product lead looking for a mentor in community-led growth. Your approach really resonated with me.', contact: 'wren.hughes@example.com' },
    { id: 'aisha', name: 'Aisha Ibrahim', time: 'Yesterday', date: 'Earlier', tone: 'coral', mode: 'creator', unread: false, saved: false, archived: false, text: 'The behind-the-scenes series is my favourite. Please do more of those!', contact: '' },
    { id: 'ben', name: 'Ben Fischer', time: 'Mon', date: 'Earlier', tone: 'blue', mode: 'portfolio', unread: false, saved: true, archived: false, text: 'We met by the coffee. I am hiring a first designer and would value your take on the role.', contact: 'ben.fischer@example.com' },
    { id: 'ada', name: 'Ada Dubois', time: 'Mon', date: 'Earlier', tone: 'purple', mode: 'networking', unread: false, saved: false, archived: false, text: 'Would love to chat about next season. Are you taking speaker suggestions?', contact: 'ada.dubois@example.com' },
    { id: 'jules', name: 'Jules Taylor', time: 'Sun', date: 'Earlier', tone: '', mode: 'basic', unread: false, saved: false, archived: true, text: 'That playlist was perfect. See you at the next one!', contact: '' },
  ]
  const events = [
    { id: 'design-night', name: 'Design Night', month: 'DEC', day: '05', date: 'Sat, 5 December · 18:00', place: 'Studio 9, Peckham', guests: 38, capacity: 50, status: 'Upcoming', audience: 'organising' },
    { id: 'founders', name: 'Founders, after hours', month: 'DEC', day: '12', date: 'Sat, 12 December · 19:00', place: 'The Trampery, London', guests: 26, capacity: 60, status: 'Upcoming', audience: 'organising' },
    { id: 'breakfast', name: 'Community breakfast', month: 'JAN', day: '09', date: 'Sat, 9 January · 09:00', place: 'Location to be confirmed', guests: 0, capacity: 30, status: 'Draft', audience: 'organising' },
    { id: 'climate', name: 'Climate & coffee', month: 'DEC', day: '08', date: 'Tue, 8 December · 09:30', place: 'Second Home, Spitalfields', guests: 42, capacity: 60, status: 'Your pass is ready', audience: 'attending' },
  ]
  const guests = [ ['Grace Reid', 'Climate community lead', 'coral'], ['Vik Chen', 'Founder · Better Together', 'blue'], ['Wren Hughes', 'Product lead', 'purple'], ['Ada Dubois', 'Independent designer', ''], ['Ben Fischer', 'Founder · Common Ground', 'blue'], ['Aisha Ibrahim', 'Creative producer', 'coral'] ]
  const state = { filter: 'all', modeFilter: 'all', search: '', live: 'networking', paused: false, eventTab: 'organising', range: 7, profile: { name: 'Amara Okafor', role: 'Community lead', company: 'Northside Founders', bio: 'I bring people together around ideas worth sharing.' }, notifications: true, accepted: false, dismissed: false, chat: [] }
  let route = '', toastTimer, undoAction, focusReturn
  const scrollPositions = new Map()
  const screen = $('#screen'), sheet = $('#sheet')
  const getMode = id => modes.find(mode => mode.id === id) || modes[0]
  const unread = () => messages.filter(message => message.unread && !message.archived).length
  const badge = id => { const mode = getMode(id); return `<span class="pill ${mode.tone}">${icon(mode.icon)}${mode.title}</span>` }
  const liveStrip = () => `<div class="live-strip"><span class="live-label">${state.paused ? icon('Pause') : '<i class="dot"></i>'}${state.paused ? 'Paused' : 'Live'}</span><strong>${getMode(state.live).title}</strong><a href="#/modes" class="text-link">Change ${chevron()}</a></div>`
  const empty = (title, note, symbol = 'Tray') => `<div class="empty">${icon(symbol)}<h2>${title}</h2><p class="intro">${note}</p></div>`
  function toast(text, undo) {
    clearTimeout(toastTimer); undoAction = undo
    $('#toast').innerHTML = `<span>${escape(text)}</span>${undo ? '<button type="button" data-action="undo">Undo</button>' : ''}`
    $('#toast').classList.add('show')
    toastTimer = setTimeout(() => { $('#toast').classList.remove('show'); undoAction = undefined }, undo ? 7000 : 3400)
  }
  function openSheet(title, html) {
    focusReturn = document.activeElement
    sheet.innerHTML = `<header><h2 id="sheet-title">${title}</h2><button class="icon-btn" type="button" data-action="close-sheet" aria-label="Close ${title}">${icon('X')}</button></header><div class="sheet-body">${html}</div>`
    if (!sheet.open) sheet.showModal()
  }
  function closeSheet() { sheet.close(); if (focusReturn?.isConnected) focusReturn.focus({ preventScroll: true }) }
  function header(title, section, parent, parentLabel, count = '') {
    $('#app-header').innerHTML = parent
      ? `<a class="back-btn" href="#/${parent}" aria-label="Back to ${parentLabel}">${icon('CaretLeft')}${parentLabel}</a><div class="detail-heading"><span class="header-context">${section}</span><h1 tabindex="-1">${title}</h1></div><button class="icon-btn qr-btn" data-action="qr" aria-label="Show your QR">${icon('QrCode')}</button>`
      : `<div><span class="header-context">${section}</span><div class="header-title"><h1 tabindex="-1">${title}</h1>${count ? `<span class="count">${count}</span>` : ''}</div></div><div class="header-actions">${title === 'Inbox' ? `<a class="icon-btn" href="#/insights" aria-label="Open Insights">${icon('ChartLineUp')}</a>` : ''}<button class="icon-btn qr-btn" data-action="qr" aria-label="Show your QR">${icon('QrCode')}</button></div>`
  }
  function navigation(active) {
    const tabs = [['inbox', 'Inbox', 'Tray'], ['modes', 'Modes', 'SquaresFour'], ['events', 'Events', 'CalendarBlank'], ['you', 'You', 'UserCircle']]
    $('#tabbar').innerHTML = tabs.map(([id, label, symbol]) => `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span>${id === 'inbox' && unread() ? `<span class="badge" aria-label="${unread()} unread">${unread()}</span>` : ''}</a>`).join('')
    $('#review').innerHTML = `<div class="wordmark">${icon('QrCode')}scanme.</div><span class="eyebrow">A new mobile direction</span><h2>More signal.<br>Less wandering.</h2><p>Your conversations up front. One place for every task. A clear way back, wherever you go.</p><div class="review-links">${tabs.map(([id, label, symbol]) => `<a href="#/${id}" ${active === id ? 'aria-current="page"' : ''}>${icon(symbol)}${label}</a>`).join('')}</div><div class="review-controls"><button data-action="theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'Sun' : 'Moon')} Change theme</button><button data-action="notes">Design notes</button></div><p class="review-note">Try a message, switch a Mode, explore an event or show your QR. All changes stay in this demo.<br><a href="#/insights">Explore Insights</a> · <button data-action="reset" style="font:inherit;color:inherit;padding:0;text-decoration:underline">Reset demo</button></p>`
  }
  function messageRows() {
    const list = messages.filter(message => (state.filter === 'archived' ? message.archived : !message.archived) && (state.filter !== 'unread' || message.unread) && (state.filter !== 'saved' || message.saved) && (state.modeFilter === 'all' || message.mode === state.modeFilter) && `${message.name} ${message.text}`.toLowerCase().includes(state.search.toLowerCase()))
    let group = ''
    return list.length ? list.map(message => {
      const label = group !== message.date ? `<div class="date-label">${message.date}<span>${group === '' ? `${list.length} conversations` : ''}</span></div>` : ''
      group = message.date
      return `${label}<a class="message-row" href="#/message/${message.id}" data-unread="${message.unread}" aria-label="${escape(message.name)}, ${message.unread ? 'unread, ' : ''}${getMode(message.mode).title}. ${escape(message.text)}">${avatar(message.name, message.tone)}<div class="grow"><div class="row"><strong>${escape(message.name)}</strong><time>${message.time}</time></div><p>${escape(message.text)}</p>${badge(message.mode)}${message.saved ? '<span class="sr-only">Saved</span>' : ''}</div></a>`
    }).join('') : empty('Nothing here yet', state.search ? 'Try another name or search term.' : 'Try another filter, or come back after your next hello.')
  }
  function inbox() {
    header('Inbox', 'Your personal workspace', null, null, unread() ? `${unread()} new` : '')
    return `<div class="page">${liveStrip()}<div class="inbox-tools"><div class="search-row"><label class="search">${icon('MagnifyingGlass')}<span class="sr-only">Search conversations</span><input id="inbox-search" type="search" placeholder="Search conversations" value="${escape(state.search)}" autocomplete="off"></label><button type="button" class="icon-btn filter-btn" data-action="filters" aria-label="Filter by Mode${state.modeFilter !== 'all' ? ', filter applied' : ''}">${icon('SlidersHorizontal')}${state.modeFilter !== 'all' ? '<span class="dot"></span>' : ''}</button></div><nav class="segments" aria-label="Inbox folders">${[['all', 'All'], ['unread', 'Unread'], ['saved', 'Saved']].map(([id, label]) => `<button type="button" data-filter="${id}" aria-pressed="${state.filter === id}">${label}${id === 'unread' ? `<span class="tiny-count">${unread()}</span>` : ''}</button>`).join('')}<button type="button" data-action="folders" aria-label="More folders${state.filter === 'archived' ? ', Archived selected' : ''}" aria-pressed="${state.filter === 'archived'}">${icon('DotsThree')}</button></nav></div><div class="inbox-list" id="message-list">${messageRows()}</div></div>`
  }
  function messageView(id) {
    const message = messages.find(item => item.id === id)
    if (!message) return missing('inbox')
    message.unread = false
    header(escape(message.name), 'Personal message', 'inbox', 'Inbox')
    return `<div class="page"><div class="message-person">${avatar(message.name, message.tone, true)}<div class="grow"><h2>${escape(message.name)}</h2><p class="meta">${message.date} · ${message.time}</p></div></div><div class="row between">${badge(message.mode)}<button class="icon-btn" data-action="save:${message.id}" aria-label="${message.saved ? 'Unsave' : 'Save'} message" aria-pressed="${message.saved}">${icon(message.saved ? 'CheckCircle' : 'BookmarkSimple')}</button></div><div class="message-content">${escape(message.text)}</div>${message.contact ? `<div class="contact-link">${icon('EnvelopeSimple')}<span>${escape(message.contact)}</span></div><p class="context-note" style="margin-top:10px">${icon('LockSimple')}Contact details are shared only with you.</p>` : '<p class="context-note">This visitor did not leave contact details.</p>'}<div class="detail-footer">${button(`archive:${message.id}`, message.archived ? 'Restore' : 'Archive', 'Archive')}${button(`reply:${message.id}`, 'Contact', 'PaperPlaneTilt', 'primary')}</div><div class="panel" style="margin-top:24px">${actionRow(`unread:${message.id}`, 'Mark as unread', 'Come back to this conversation later.', 'Tray')}</div></div>`
  }
  function modesView() {
    header('Modes', 'One QR. Your choice.')
    return `<div class="page stack"><div class="row between"><p class="intro">Choose what people see<br>when they scan your QR.</p><button class="icon-btn" data-action="sharing" aria-label="Sharing settings">${icon('SlidersHorizontal')}</button></div>${modes.map(mode => `<a class="mode-card" data-live="${state.live === mode.id}" href="#/mode/${mode.id}"><span class="line-icon ${mode.tone}">${icon(mode.icon)}</span><div class="grow"><div class="row"><h2>${mode.title}</h2>${state.live === mode.id ? `<span class="pill">${state.paused ? 'Paused' : 'Live'}</span>` : ''}${['creator', 'portfolio'].includes(mode.id) ? '<span class="meta">Pro</span>' : ''}</div><p>${mode.note}</p></div>${chevron()}</a>`).join('')}<p class="context-note">${icon('LockSimple')}Switching Modes never changes your QR code.</p></div>`
  }
  function visitorCard(id, form = false) {
    const mode = getMode(id), incognito = id === 'incognito'
    return `<article class="visitor-preview"><div class="mode-cover"><strong>scanme.</strong><span>${mode.title}</span></div><div class="visitor-body">${avatar(incognito ? 'Private Visitor' : state.profile.name, mode.tone, true)}<h2>${incognito ? 'A little mystery.' : escape(state.profile.name)}</h2><p class="meta" style="margin-top:5px">${incognito ? 'No name. Just a conversation.' : `${escape(state.profile.role)} at ${escape(state.profile.company)}`}</p><p class="intro">${incognito ? 'Say hello without sharing who you are.' : escape(state.profile.bio)}</p><div class="fact"><small>${id === 'networking' ? 'LOOKING FOR' : 'ABOUT THIS MODE'}</small><p>${mode.fact}</p></div>${form ? `<form id="visitor-form" class="form-stack" style="margin-top:20px"><label class="field">${mode.prompt}<textarea name="message" placeholder="Your message…" required></textarea></label><button class="btn primary full">Preview sending</button><p class="context-note">Nothing is sent. This is a sample visitor page.</p></form>` : ''}</div></article>`
  }
  function modeView(id, preview = false) {
    const mode = modes.find(item => item.id === id)
    if (!mode) return missing('modes')
    header(preview ? 'Visitor preview' : mode.title, preview ? `${mode.title} Mode` : 'Modes', preview ? `mode/${id}` : 'modes', preview ? mode.title : 'Modes')
    if (preview) return `<div class="page stack"><p class="context-note">${icon('Eye')}This is what a visitor would see.</p>${visitorCard(id, true)}</div>`
    return `<div class="page stack"><div class="row between"><span class="pill ${mode.tone}">${icon(mode.icon)}${mode.title}</span><span class="meta">${state.live === id ? state.paused ? 'Sharing paused' : 'Live on your QR' : 'Not live'}</span></div><p class="intro">${mode.note} You control what is shared.</p>${visitorCard(id)}<a class="btn full" href="#/mode/${id}/preview">${icon('Eye')}Try the visitor view</a>${state.live === id ? button('sharing', state.paused ? 'Resume sharing' : 'Manage sharing', state.paused ? 'Play' : 'SlidersHorizontal', 'primary full') : button(`activate:${id}`, `Use ${mode.title} Mode`, 'Check', 'primary full')}<a href="#/profile" class="text-link">${icon('PencilSimple')}Edit your shared details</a></div>`
  }
  function eventRows() {
    return events.filter(event => event.audience === state.eventTab).map(event => `<a class="event-row" href="#/event/${event.id}"><span class="date-block"><small>${event.month}</small><strong>${event.day}</strong></span><div class="grow"><span class="pill ${event.status === 'Draft' ? 'coral' : ''}">${event.status}</span><h2>${escape(event.name)}</h2><p>${escape(event.place)}</p><span class="meta">${event.audience === 'attending' ? 'Your ticket & people' : `${event.guests} / ${event.capacity} guests`}</span></div>${chevron()}</a>`).join('')
  }
  function eventsView() {
    header('Events', 'Your rooms. Your people.')
    return `<div class="page"><nav class="segments filled" aria-label="Your event role">${[['organising', 'Organising'], ['attending', 'Attending']].map(([id, label]) => `<button data-event-tab="${id}" aria-pressed="${state.eventTab === id}">${label}<span class="tiny-count">${events.filter(event => event.audience === id).length}</span></button>`).join('')}</nav><div class="section-line"><h2>${state.eventTab === 'organising' ? 'Your events' : 'Coming up'}</h2>${state.eventTab === 'organising' ? '<button class="text-link" data-action="new-event">'+icon('Plus')+'New event</button>' : '<button class="text-link" data-action="join-event">Join event</button>'}</div><div class="panel">${eventRows()}</div><div style="margin-top:18px">${actionRow('join-event', 'Have an event code?', 'Find your event in one step.', 'QrCode', 'blue')}</div></div>`
  }
  function eventView(id, tab = 'overview') {
    const event = events.find(item => item.id === id)
    if (!event) return missing('events')
    header(escape(event.name), event.audience === 'attending' ? 'Attending · Events' : 'Organising · Events', 'events', 'Events')
    const attending = event.audience === 'attending'
    const navigation = `<nav class="segments filled" aria-label="${escape(event.name)} sections">${[['overview', attending ? 'My pass' : 'Overview'], ['guests', attending ? 'People' : 'Guests'], ['messages', 'Messages']].map(([key, label]) => `<a href="#/event/${id}/${key}" ${tab === key ? 'aria-current="page"' : ''}>${label}${key === 'messages' && !state.accepted ? ' <span class="tiny-count">2</span>' : ''}</a>`).join('')}</nav>`
    let content
    if (tab === 'guests') content = `<p class="intro">${attending ? 'A few people you might like to meet.' : `${event.guests} guests registered. Here are the latest arrivals.`}</p><div class="panel">${guests.map(([name, role, tone], index) => `<button class="person-row full" data-action="person:${index}" style="text-align:left">${avatar(name, tone)}<span class="grow"><strong>${name}</strong><small>${role}</small></span>${chevron()}</button>`).join('')}</div>${!attending ? button('invite', 'Invite a guest', 'Plus', 'full') : ''}`
    else if (tab === 'messages') content = `<div class="section-line"><h2>Connection requests</h2><span class="meta">${state.accepted || state.dismissed ? '1 pending' : '2 pending'}</span></div>${!state.accepted && !state.dismissed ? `<div class="panel pad stack"><div class="row">${avatar('Grace Reid', 'coral')}<div><h3>Grace Reid</h3><p class="meta">Climate community lead</p></div></div><p class="intro">“Loved meeting you. Would be great to compare notes on building a community.”</p><div class="two">${button('accept', 'Accept', 'Check', 'primary')}${button('decline', 'Not now', '', '')}</div></div>` : '<p class="context-note">' + (state.dismissed ? 'Grace’s request was dismissed.' : 'Grace’s request is accepted. You can message each other below.') + '</p>'}<div class="panel">${linkRow(`event/${id}/chat`, 'Grace Reid', escape(state.chat.at(-1) || 'See you at the next one!'), 'ChatCircle' in icons ? 'ChatCircle' : 'EnvelopeSimple', 'coral')}${actionRow('request', 'Vik Chen', 'I’d love to connect after the event.', 'Handshake', 'blue')}</div>`
    else if (attending) content = `<div class="event-hero"><span class="pill">You’re on the list</span><h2>${escape(event.name)}</h2><p>${icon('CalendarBlank')}${event.date}</p><p>${icon('MapPin')}${event.place}</p></div><div class="panel pad"><img class="qr-image" src="${images.qr}" alt="Sample event pass QR code"><p class="qr-name meta">Amara Okafor · Guest A024<br>Sample pass — not valid for entry</p></div>`
    else content = `<div class="event-hero"><span class="pill">${event.status}</span><h2>${escape(event.name)}</h2><p>${icon('CalendarBlank')}${event.date}</p><p>${icon('MapPin')}${escape(event.place)}</p></div><div class="metrics"><div><strong>${event.guests}</strong><small>Registered</small></div><div><strong>${event.capacity - event.guests}</strong><small>Places left</small></div><div><strong>${id === 'design-night' ? '24' : '8'}</strong><small>Connections</small></div></div><div class="panel">${actionRow('invite', 'Share event invite', 'Let the next guest find your room.', 'ShareNetwork', 'blue')}${actionRow('event-edit', 'Event details', 'Date, location and capacity.', 'PencilSimple')}${actionRow('event-code', 'Event QR', 'A quick way into your event.', 'QrCode', 'coral')}</div>`
    return `<div class="page stack">${navigation}${content}</div>`
  }
  function chatView(id) {
    const event = events.find(item => item.id === id)
    if (!event) return missing('events')
    header('Grace Reid', `${escape(event.name)} · Messages`, `event/${id}/messages`, 'Messages')
    return `<div class="page stack"><p class="context-note">${icon('LockSimple')}Your private conversation in ${escape(event.name)}.</p><div class="bubble">It was so good meeting you at the event. Let’s swap notes next week!<small>Grace · 10:42</small></div><div class="bubble mine">Absolutely. I’ll send over a couple of ideas.<small>You · 10:45</small></div>${state.chat.map(text => `<div class="bubble mine">${escape(text)}<small>You · Just now</small></div>`).join('')}<form id="chat-form" class="form-stack"><label class="field">Message Grace<textarea name="message" required placeholder="Write a message…" maxlength="1000"></textarea></label><button class="btn primary">${icon('PaperPlaneTilt')}Send in demo</button><p class="meta">Demo only. No message leaves this prototype.</p></form></div>`
  }
  function youView() {
    header('You', 'Profile & your tools')
    return `<div class="page"><div class="profile-head">${avatar(state.profile.name, '', true)}<div class="grow"><h2>${escape(state.profile.name)}</h2><p>${escape(state.profile.role)}</p><span class="pill">Pro member</span></div></div><div class="panel">${linkRow('profile', 'Your details', 'What you share, all in one place.', 'PencilSimple')}${linkRow('insights', 'Insights', 'See what starts a conversation.', 'ChartLineUp', 'blue')}${linkRow('shop', 'QR shop', 'Your code, out in the world.', 'Storefront', 'coral')}</div><div class="section-line"><small>Preferences</small></div><div class="panel">${actionRow('theme', 'Appearance', document.documentElement.dataset.theme === 'dark' ? 'Dark theme · tap to change' : 'Light theme · tap to change', document.documentElement.dataset.theme === 'dark' ? 'Moon' : 'Sun', 'purple')}${linkRow('settings', 'Account & settings', 'Notifications, plan and privacy.', 'GearSix')}${actionRow('notes', 'About this concept', 'What changed and why.', 'Info')}</div><p class="context-note" style="margin-top:18px">${icon('LockSimple')}Your live Mode controls which details visitors see.</p></div>`
  }
  function profileView() {
    header('Your details', 'You · Profile', 'you', 'You')
    return `<div class="page stack"><p class="intro">Add your details once. Each Mode decides what to show.</p><form id="profile-form" class="form-stack"><div class="panel pad form-stack"><h2>The basics</h2><label class="field">Full name<input name="name" value="${escape(state.profile.name)}" required maxlength="70" autocomplete="name"></label><label class="field">Short bio<textarea name="bio" maxlength="180">${escape(state.profile.bio)}</textarea><small>Keep it brief. Let a conversation do the rest.</small></label></div><div class="panel pad form-stack"><h2>Professional</h2><label class="field">Role<input name="role" value="${escape(state.profile.role)}" maxlength="80"></label><label class="field">Company<input name="company" value="${escape(state.profile.company)}" maxlength="80"></label></div><button class="btn primary full">${icon('Check')}Save demo profile</button></form><a class="btn full" href="#/mode/${state.live}/preview">${icon('Eye')}Preview what visitors see</a></div>`
  }
  function insightsView() {
    header('Insights', 'Your personal workspace', 'inbox', 'Inbox')
    const long = state.range === 30
    return `<div class="page stack"><div class="row between"><p class="intro">A little perspective<br>on your connections.</p><div class="segments filled" aria-label="Insight period"><button data-range="7" aria-pressed="${!long}">7 days</button><button data-range="30" aria-pressed="${long}">30 days</button></div></div><div class="insights-stats">${[['Page visits', long ? '110' : '29', '+12% this period'], ['Conversations', long ? '35' : '8', 'People who said hello'], ['Link clicks', long ? '34' : '9', 'Your chosen links'], ['Response rate', long ? '32%' : '28%', 'Responses ÷ visits']].map(([label, value, note]) => `<article><small>${label}</small><strong>${value}</strong><small>${note}</small></article>`).join('')}</div><article class="panel pad"><h2>Visits & conversations</h2><div class="legend"><span><i></i>Visits</span><span><i class="coral"></i>Conversations</span></div><svg class="chart" viewBox="0 0 320 180" role="img" aria-label="Sample weekly visits peak on Thursday at 12, with 4 conversations"><line x1="20" x2="305" y1="30" y2="30"/><line x1="20" x2="305" y1="75" y2="75"/><line x1="20" x2="305" y1="120" y2="120"/><polyline points="25,110 70,85 115,100 160,20 205,56 250,90 295,75"/><polyline class="responses" points="25,130 70,122 115,127 160,95 205,110 250,128 295,120"/>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => `<text x="${13 + index * 45}" y="165">${day}</text>`).join('')}</svg><p class="context-note" style="margin-top:10px">Thursday brought the most visits this week.</p></article><div class="panel pad stack"><h2>What’s working</h2><div class="row between"><span>${badge('networking')}</span><strong>24 conversations</strong></div><div class="row between"><span>${badge('basic')}</span><strong>11 conversations</strong></div><p class="meta">Sample figures to demonstrate the layout.</p></div></div>`
  }
  function shopView() {
    header('QR shop', 'You · Your code', 'you', 'You')
    return `<div class="page stack"><div class="panel pad" style="background:var(--coralsoft)"><h2>A hello, wherever you go.</h2><p class="intro" style="margin-top:7px">The same permanent QR. A few more ways to wear it.</p></div><div class="two">${[['cards', 'Pocket cards', 'A small introduction.'], ['patch', 'The QR patch', 'Wear your next hello.'], ['badges', 'Event badges', 'Made for the room.']].map(([id, name, note]) => `<button class="shop-tile" data-action="product:${id}"><img src="${images[id]}" alt="${name}" loading="lazy"><div><strong>${name}</strong><p>${note}</p></div></button>`).join('')}</div><p class="context-note">${icon('Info')}Concept products. No checkout or payment in this demo.</p></div>`
  }
  function settingsView() {
    header('Settings', 'You · Account', 'you', 'You')
    return `<div class="page stack"><div class="panel pad"><h2>Your account</h2><p class="intro" style="margin-top:8px">amara@example.com</p><div class="row between" style="margin-top:15px"><span class="pill">Pro plan</span>${button('plan', 'View plan', '', '')}</div></div><div class="panel pad"><h2>Preferences</h2><label class="settings-toggle"><span>Email me about new responses</span><input id="notifications" type="checkbox" ${state.notifications ? 'checked' : ''}></label><button data-action="theme" class="settings-toggle full" style="text-align:left"><span>Appearance</span><span class="row meta">${document.documentElement.dataset.theme === 'dark' ? 'Dark' : 'Light'} ${chevron()}</span></button></div><div class="panel">${actionRow('privacy', 'Your data & privacy', 'Understand what your Modes share.', 'LockSimple')}${actionRow('reset', 'Reset prototype', 'Restore the sample data and start again.', 'ArrowCounterClockwise')}</div></div>`
  }
  function missing(parent) { header('Page not found', 'Prototype', parent, 'Back'); return `<div class="page">${empty('Let’s get you back', 'Choose a tab below to keep exploring.')}</div>` }
  function render() {
    scrollPositions.set(route, screen.scrollTop)
    route = location.hash.replace(/^#\/?/, '') || 'inbox'
    const [page, id, sub] = route.split('/')
    let content, active = 'inbox'
    if (page === 'inbox') content = inbox()
    else if (page === 'message') content = messageView(id)
    else if (page === 'insights') content = insightsView()
    else if (page === 'modes') { content = modesView(); active = 'modes' }
    else if (page === 'mode') { content = modeView(id, sub === 'preview'); active = 'modes' }
    else if (page === 'events') { content = eventsView(); active = 'events' }
    else if (page === 'event') { content = sub === 'chat' ? chatView(id) : eventView(id, sub); active = 'events' }
    else { active = 'you'; content = page === 'you' ? youView() : page === 'profile' ? profileView() : page === 'shop' ? shopView() : page === 'settings' ? settingsView() : missing('inbox') }
    screen.innerHTML = content
    navigation(active)
    screen.scrollTop = scrollPositions.get(route) || 0
    $('#app-header h1')?.focus({ preventScroll: true })
    document.title = `ScanMe · ${$('#app-header h1')?.textContent || 'Mobile concept'} · Prototype`
    if (sheet.open) closeSheet()
  }
  function filters() {
    openSheet('Filter conversations', `<p class="intro">Choose which Mode’s conversations you want to see.</p><form id="filter-form">${[{ id: 'all', title: 'All Modes' }, ...modes].map(mode => `<label class="choice"><input type="radio" name="mode" value="${mode.id}" ${state.modeFilter === mode.id ? 'checked' : ''}>${mode.title}</label>`).join('')}<button class="btn primary full" style="margin-top:18px">Apply filter</button></form>`)
  }
  function qrSheet(event = false) {
    openSheet(event ? 'Event QR' : 'Your ScanMe QR', `<div class="qr-name"><h3>${event ? 'Design Night' : escape(state.profile.name)}</h3><p>${event ? 'A sample invite to your room.' : `${getMode(state.live).title} Mode · ${state.paused ? 'Sharing paused' : 'Live'}`}</p></div><img src="${images.qr}" class="qr-image" alt="Sample QR code for this concept"><p class="context-note" style="margin-bottom:16px">${icon('Info')}Demo QR only. This is not your real account’s code.</p><div class="two">${button('copy-demo', 'Copy demo link', 'Copy')}${button('share-demo', 'Share concept', 'ShareNetwork', 'primary')}</div>`)
  }
  function sharing() {
    openSheet('Personal sharing', `<p class="intro">Your ${getMode(state.live).title} Mode is ${state.paused ? 'paused' : 'live'}. ${state.paused ? 'Visitors cannot see your page.' : 'Visitors see the information this Mode shares.'}</p>${button('toggle-sharing', state.paused ? 'Resume in demo' : 'Pause in demo', state.paused ? 'Play' : 'Pause', 'primary full')}<p class="context-note" style="margin-top:14px">This changes the prototype only.</p>`)
  }
  async function copyText(value) {
    try { await navigator.clipboard.writeText(value); toast('Demo link copied') } catch { openSheet('Demo link', `<p class="intro">Copy this sample link:</p><label class="field">Link<input readonly value="${escape(value)}"></label>`) }
  }
  document.addEventListener('click', async event => {
    const target = event.target.closest('button,[data-action]')
    if (!target) return
    if (target.dataset.filter) { state.filter = target.dataset.filter; render(); return }
    if (target.dataset.eventTab) { state.eventTab = target.dataset.eventTab; render(); return }
    if (target.dataset.range) { state.range = Number(target.dataset.range); render(); return }
    const [action, id] = (target.dataset.action || '').split(':')
    if (!action) return
    if (action === 'close-sheet') closeSheet()
    else if (action === 'qr' || action === 'event-code') qrSheet(action === 'event-code')
    else if (action === 'theme') { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; render(); toast(`${document.documentElement.dataset.theme === 'dark' ? 'Dark' : 'Light'} appearance`) }
    else if (action === 'notes') openSheet('Less effort. More clarity.', `<div class="stack"><p class="intro">A proposed mobile direction for ScanMe.</p><h3>Know where you are</h3><p class="intro">Four stable tabs. Clear titles. Event screens identify the event and your role. Every detail has a named way back.</p><h3>See the useful things first</h3><p class="intro">Conversations start near the top. Small Mode labels, clear unread states and compact rows make scanning easier.</p><h3>Keep your place</h3><p class="intro">Open a message, go back, and keep your filters and scroll position. QR stays one tap away.</p><h3>Less on each decision</h3><p class="intro">Filters, switching Modes and sharing controls open only when needed. Shop and settings live under You.</p><p class="meta">Pattern references: <a href="https://m2.material.io/design/navigation/" target="_blank" rel="noopener" style="text-decoration:underline">Material navigation</a> and <a href="https://support.google.com/mail/answer/18522?co=GENIE.Platform%3DAndroid&hl=en" target="_blank" rel="noopener" style="text-decoration:underline">Gmail inbox layouts</a>. This is an original ScanMe concept.</p></div>`)
    else if (action === 'filters') filters()
    else if (action === 'folders') openSheet('Inbox folders', `<div class="stack">${button('folder:all', 'All conversations', 'Tray', 'full')}${button('folder:archived', 'Archived', 'Archive', 'full')}<p class="meta">Saved and unread are always one tap away in the inbox.</p></div>`)
    else if (action === 'folder') { state.filter = id; closeSheet(); render() }
    else if (action === 'sharing') sharing()
    else if (action === 'toggle-sharing') { state.paused = !state.paused; closeSheet(); render(); toast(state.paused ? 'Sharing paused in demo' : 'Sharing resumed in demo') }
    else if (action === 'activate') openSheet(`Switch to ${getMode(id).title}?`, `<p class="intro">People scanning your permanent QR would see your ${getMode(id).title} Mode. Your existing conversations stay in the inbox.</p>${button(`confirm-mode:${id}`, 'Switch Mode in demo', 'Check', 'primary full')}<p class="meta" style="margin-top:14px">Your real ScanMe account is unaffected.</p>`)
    else if (action === 'confirm-mode') { state.live = id; state.paused = false; closeSheet(); render(); toast(`${getMode(id).title} is live in the demo`) }
    else if (action === 'save') { const message = messages.find(item => item.id === id); message.saved = !message.saved; render(); toast(message.saved ? 'Saved for later' : 'Removed from saved') }
    else if (action === 'archive') { const message = messages.find(item => item.id === id); const before = message.archived; message.archived = !before; location.hash = '/inbox'; toast(before ? 'Restored to inbox' : 'Conversation archived', () => { message.archived = before; render(); toast('Change undone') }) }
    else if (action === 'unread') { messages.find(item => item.id === id).unread = true; location.hash = '/inbox'; toast('Marked unread') }
    else if (action === 'reply') { const message = messages.find(item => item.id === id); openSheet(message.contact ? 'Continue the conversation' : 'No contact details', `<p class="intro">${message.contact ? `${escape(message.name)} shared this address so you can follow up.` : 'This visitor did not leave a way to reach them. You can save their message for later.'}</p>${message.contact ? `<div class="contact-link">${icon('EnvelopeSimple')}<span>${escape(message.contact)}</span></div>` : ''}<p class="meta" style="margin-top:16px">Demo only. No email or message will be sent.</p>`) }
    else if (action === 'undo') { clearTimeout(toastTimer); const undo = undoAction; undoAction = undefined; undo?.() }
    else if (action === 'copy-demo') await copyText('https://scanme.example/mobile-concept')
    else if (action === 'share-demo') await copyText('https://scanme.200boxes.com/prototype/mobile')
    else if (action === 'new-event') openSheet('New event', `<p class="intro">Add an event to this prototype.</p><form id="event-form" class="form-stack"><label class="field">Event name<input name="name" required maxlength="60" placeholder="Your next great gathering"></label><label class="field">Date<input name="date" type="date" required value="2026-12-18"></label><label class="field">Location<input name="place" required maxlength="80" placeholder="Venue or city"></label><button class="btn primary">Create demo event</button></form>`)
    else if (action === 'join-event') openSheet('Join an event', `<p class="intro">Try the sample code <strong>COFFEE</strong> to open an attendee pass.</p><form id="join-form" class="form-stack"><label class="field">Event code<input name="code" required placeholder="COFFEE" autocomplete="off"></label><button class="btn primary">Find demo event</button><p id="join-feedback" class="meta" role="status"></p></form>`)
    else if (action === 'invite') openSheet('Invite people', `<p class="intro">A single invite link gives your guests a place to join.</p><div class="contact-link">scanme.example/e/design-night</div><div style="margin-top:16px">${button('copy-event', 'Copy demo invite', 'Copy', 'primary full')}</div><p class="meta" style="margin-top:12px">Sample invite only.</p>`)
    else if (action === 'copy-event') await copyText('https://scanme.example/e/design-night')
    else if (action === 'event-edit') { const eventData = events.find(item => item.id === route.split('/')[1]); openSheet('Event details', `<p class="intro">${escape(eventData.name)}</p><div class="stack"><p>${escape(eventData.date)}</p><p>${escape(eventData.place)}</p><p>${eventData.capacity} guest capacity</p><p class="meta">This concept focuses on mobile navigation. Full event editing remains in the existing app.</p></div>`) }
    else if (action === 'person') { const [name, role, tone] = guests[Number(id)]; openSheet(escape(name), `<div class="stack">${avatar(name, tone, true)}<p>${role}</p><p class="intro">Here to meet people building thoughtful communities.</p>${button('connect', 'Request connection', 'Handshake', 'primary full')}</div>`) }
    else if (action === 'connect') { closeSheet(); toast('Connection requested in demo') }
    else if (action === 'accept') { state.accepted = true; render(); toast('Connection accepted in demo') }
    else if (action === 'decline') { state.dismissed = true; render(); toast('Request dismissed in demo', () => { state.dismissed = false; render() }) }
    else if (action === 'request') openSheet('Vik wants to connect', `<p class="intro">“I’d love to connect after the event and compare community ideas.”</p>${button('connect', 'Accept in demo', 'Handshake', 'primary full')}`)
    else if (action === 'product') openSheet('Your QR, out in the world', `<img src="${images[id]}" alt="ScanMe QR product" style="width:100%;border-radius:12px;margin-bottom:15px"><p class="intro">A place for your permanent ScanMe QR. This concept includes browsing only.</p><p class="meta">No payment or order will be created.</p>`)
    else if (action === 'plan') openSheet('Your Pro plan', `<div class="stack"><span class="pill">Pro · Sample account</span><h3>More ways to show up.</h3><p class="intro">All five Modes, longer response history and tools for your events.</p><p class="meta">Billing is not connected to this prototype.</p></div>`)
    else if (action === 'privacy') openSheet('Your information. Your choice.', `<div class="stack"><h3>Your Mode decides what is visible</h3><p class="intro">Editing your profile never reveals a field your active Mode hides.</p><h3>Your inbox is private</h3><p class="intro">A visitor’s introduction and contact details are shared with you.</p><p class="meta">This prototype contains fictional people and browser-local sample state only.</p></div>`)
    else if (action === 'reset') { location.reload() }
  })
  document.addEventListener('input', event => {
    if (event.target.id === 'inbox-search') { state.search = event.target.value; $('#message-list').innerHTML = messageRows() }
  })
  document.addEventListener('change', event => {
    if (event.target.id === 'notifications') { state.notifications = event.target.checked; toast('Demo preference updated') }
  })
  document.addEventListener('submit', event => {
    const form = event.target
    if (!['profile-form', 'filter-form', 'visitor-form', 'event-form', 'join-form', 'chat-form'].includes(form.id)) return
    event.preventDefault()
    const data = new FormData(form)
    if (form.id === 'profile-form') { for (const field of ['name', 'role', 'company', 'bio']) state.profile[field] = String(data.get(field)).trim(); toast('Demo profile saved'); location.hash = '/you' }
    else if (form.id === 'filter-form') { state.modeFilter = String(data.get('mode')); closeSheet(); render(); toast(state.modeFilter === 'all' ? 'Showing all Modes' : `Filtered to ${getMode(state.modeFilter).title}`) }
    else if (form.id === 'visitor-form') toast('Preview complete — nothing was sent')
    else if (form.id === 'event-form') { const date = new Date(`${data.get('date')}T12:00:00`); const id = `demo-${events.length}`; events.unshift({ id, name: String(data.get('name')).trim(), month: date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(), day: String(date.getDate()).padStart(2, '0'), date: date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }), place: String(data.get('place')).trim(), guests: 0, capacity: 50, status: 'Draft', audience: 'organising' }); closeSheet(); state.eventTab = 'organising'; location.hash = `/event/${id}`; toast('Demo event created') }
    else if (form.id === 'join-form') { if (String(data.get('code')).trim().toUpperCase() === 'COFFEE') { closeSheet(); state.eventTab = 'attending'; location.hash = '/event/climate' } else $('#join-feedback').textContent = 'Try COFFEE — this demo uses one sample event.' }
    else if (form.id === 'chat-form') { state.chat.push(String(data.get('message')).trim()); render(); screen.scrollTop = screen.scrollHeight; toast('Added to demo conversation') }
  })
  sheet.addEventListener('click', event => { if (event.target === sheet) { const rect = sheet.getBoundingClientRect(); if (event.clientY < rect.top || event.clientY > rect.bottom || event.clientX < rect.left || event.clientX > rect.right) closeSheet() } })
  window.addEventListener('hashchange', render)
  render()
})()
