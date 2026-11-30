export type Screen = 'website' | 'home' | 'modes' | 'events' | 'shop' | 'profile'
export type PersonalMode = 'Basic' | 'Networking' | 'Incognito' | 'Creator' | 'Portfolio'
export type Message = {
  id: number
  name: string
  initials: string
  visitor: string
  mode: PersonalMode
  time: string
  date: string
  note: string
  question: string
  answer: string
  contact?: string
  read: boolean
  archived: boolean
  blocked: boolean
  reported: boolean
}

// Fictional, deliberately local records. Nothing in this preview reads or writes account data.
export const sampleMessages: Message[] = [
  { id: 1, name: 'Imani Okafor', initials: 'IO', visitor: 'C8F2', mode: 'Networking', time: '10:42', date: 'Today, 10:42', note: 'Really enjoyed our chat about making creative spaces more accessible. I’d love to pick it up over coffee next week. Your point about starting small really stayed with me.', question: 'What should I remember about you?', answer: 'I run a small design studio in Peckham. We help independent venues tell their story, and I’m looking for people to collaborate with on a community project.', contact: 'imani@studio.example', read: true, archived: false, blocked: false, reported: false },
  { id: 2, name: 'Visitor A72B', initials: 'A7', visitor: 'A72B', mode: 'Incognito', time: '09:18', date: 'Today, 09:18', note: 'The exhibition was brilliant. Would have loved a little more time for questions at the end!', question: 'How was the experience?', answer: '4 out of 5', read: false, archived: false, blocked: false, reported: false },
  { id: 3, name: 'Rafael Costa', initials: 'RC', visitor: 'D4E1', mode: 'Networking', time: 'Yesterday', date: 'Yesterday, 18:36', note: 'The photo walk sounds right up my street. Let me know when you’re planning the next one.', question: 'What should I remember about you?', answer: 'Photographer and occasional printmaker. I’m always up for a walk around south London with a camera.', contact: 'rafael@photos.example', read: false, archived: false, blocked: false, reported: false },
  { id: 4, name: 'Leila Haddad', initials: 'LH', visitor: 'F2C9', mode: 'Portfolio', time: 'Yesterday', date: 'Yesterday, 16:05', note: 'I’m putting together a small exhibition in January. Your portrait series would be a lovely fit. Are you open to a conversation?', question: 'Tell me about your project', answer: 'A group exhibition exploring belonging, with six artists working across photography and sound.', contact: 'leila@gallery.example', read: false, archived: false, blocked: false, reported: false },
  { id: 5, name: 'Visitor B19F', initials: 'B1', visitor: 'B19F', mode: 'Basic', time: 'Thu', date: 'Thursday, 14:22', note: 'Such a good idea having the code on your jacket. Much easier than trying to remember a username.', question: 'What brought you here?', answer: 'Saw your work at the open studio.', read: true, archived: false, blocked: false, reported: false },
  { id: 6, name: 'Nia Bennett', initials: 'NB', visitor: 'E7A3', mode: 'Creator', time: 'Thu', date: 'Thursday, 11:08', note: 'Just found your latest print collection. Would love to know if you’re doing a workshop soon.', question: 'What would you like to see next?', answer: 'A behind-the-scenes studio session.', contact: 'nia@creative.example', read: false, archived: false, blocked: false, reported: false },
  { id: 7, name: 'Oliver Mensah', initials: 'OM', visitor: 'C3D6', mode: 'Networking', time: 'Wed', date: 'Wednesday, 17:49', note: 'Good meeting you at the talk. Here’s my email so we can stay in touch about the residency.', question: 'What should I remember about you?', answer: 'Artist working with found materials. Currently building a residency programme for emerging makers.', contact: 'oliver@makers.example', read: true, archived: false, blocked: false, reported: false },
  { id: 8, name: 'Visitor D62A', initials: 'D6', visitor: 'D62A', mode: 'Incognito', time: 'Tue', date: 'Tuesday, 20:14', note: 'Loved the atmosphere and the people. Please do another one.', question: 'Would you come again?', answer: 'Yes, absolutely.', read: true, archived: false, blocked: false, reported: false },
]

export const modeDescriptions: Record<PersonalMode, { body: string; detail: string; pro?: boolean }> = {
  Basic: { body: 'A simple hello.', detail: 'Your introduction, chosen links and one casual question.' },
  Networking: { body: 'Make the next connection.', detail: 'Your role, what you offer and a way for people to introduce themselves.' },
  Incognito: { body: 'Let the answers speak.', detail: 'Collect honest feedback without displaying your identity.' },
  Creator: { body: 'Bring people into your world.', detail: 'Your latest work, social links and a collaboration enquiry.', pro: true },
  Portfolio: { body: 'Let your work start the conversation.', detail: 'A selection of projects and an invitation to get in touch.', pro: true },
}

export type DemoEvent = { id: number; name: string; date: string; month: string; day: string; location: string; guests: number; status: 'Upcoming' | 'Draft' | 'Ended' }
export const sampleEvents: DemoEvent[] = [
  { id: 1, name: 'South London creative exchange', date: '12 December 2026 · 18:00–21:00', month: 'DEC', day: '12', location: 'Copeland Gallery, Peckham', guests: 68, status: 'Upcoming' },
  { id: 2, name: 'An evening at the studio', date: '19 December 2026 · 17:30–20:00', month: 'DEC', day: '19', location: 'Deptford, London', guests: 0, status: 'Draft' },
  { id: 3, name: 'Open doors, new ideas', date: '14 November 2026 · 18:00–21:00', month: 'NOV', day: '14', location: 'Peckham Levels, London', guests: 42, status: 'Ended' },
]
