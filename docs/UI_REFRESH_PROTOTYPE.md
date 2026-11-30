# ScanMe: colour and motion prototype

The real application integration, changed screens and validation are documented in
[UI_PROTOTYPE_INTEGRATION.md](UI_PROTOTYPE_INTEGRATION.md). This document describes
the standalone sample-data prototype.

The current prototype is `prototypes/ScanMe_Animated_Prototype.html`.
Open that file directly in a browser; it embeds its fonts, icons, photographs, CSS
and JavaScript and needs no server or network connection.
`prototypes/ScanMe_Inspired_Prototype.html` is regenerated with the same content.

The same version is served at `/prototype` in the Next.js app. Its toolbar says
**Colour & motion prototype**. The earlier Miles/neutral-sidebar exploration has
moved to `/prototype/previous`. The other existing HTML prototypes are preserved.

## Direction and references

All twelve PNG files in `prototypes/Picture Inspiration for prototype` were opened
and visually inspected before implementation. The new version follows their deep
pine navigation, lime active navigation item, paper canvas, stronger headings,
white panels, clear reading pane and photo-led product/event areas.

The revised colour direction adds warm coral to event dates, saved states, selected
highlights, the responses chart and the public headline. Primary actions stay pine
and active navigation stays lime. The references' blue, lavender and peach return
as small, muted Mode labels and avatar fills. Text and icons accompany colour;
amber still identifies draft/incomplete states. All accents have corresponding
light and dark tokens. The new tinted text pairs measure at least 5.30:1 contrast
in light mode and 7.09:1 in dark mode.

## Motion

Native Web Animations animate screen entrances (300 ms with at most 125 ms stagger),
navigation selection (280 ms), message readers (220 ms), Mode previews (280 ms),
saved bookmarks (320 ms), switches (180 ms), dialogs and local chat messages
(240 ms), and notifications (220 ms). Hover movement is limited to a few pixels.
Motion uses transform and opacity and never loops. Ordinary rerenders and typing
do not replay whole-screen entrances. Message selection starts the new reader at
the top. The chart remains dashed/solid as well as using two different colours.

The toolbar provides **Motion on/off** and **Replay screen animation**. Pausing
cancels active animations. An operating-system reduced-motion preference disables
motion and takes precedence over the preview control, including when it changes
while the page is open. A browser without Web Animations still renders usable views.

Design references: [Carbon motion choreography](https://www.carbondesignsystem.com/building-blocks/foundations/motion/choreography),
[W3C animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions),
and [W3C use of colour](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

| Supplied picture | Implemented view |
| --- | --- |
| ScanMe Home Inbox Redesign | Home, message folders/search, Mode filter, reader, archive/undo, unread and block/report |
| ScanMe audience insights dashboard | Insights, 7/30-day periods, visits/responses chart, day inspection, outcomes, Mode breakdown, CSV |
| ScanMe Creator mode preview | Modes, independent selected/active Mode, visitor preview, permanent QR and profile customisation |
| ScanMe event management workspace | Organising/Attending, invitation form, status/search, event rows and draft creation |
| Design Night event management dashboard | Overview, capacity, guest list, local guest addition, badges/CSV/print and event settings |
| ScanMe Profile Editor with Live Preview | Collapsible details, professional fields, social links, preview by Mode, local photo selection and save |
| ScanMe account and privacy settings | Account, notifications, privacy/data, billing preview and local sample export |
| ScanMe QR shop storefront concept | Feature banner, product categories, product preview and local interest state |
| Your event card is ready | Attendee event home, editable sample card, QR, sharing/request preferences and keep-copy state |
| Find your people at Design Night | Search by name/topic/tag, role filters, profile detail, save and sample introduction request |
| Saved people follow-up shortlist | Private saved list, search, unsave, CSV export and keep-copy state |
| Attendee messages and connection requests | Requests/Chats/Sent, accept/decline with undo, local conversation and message composition |

The Website switch also presents a public-facing page using the same design language
and the repository's existing gallery photography.

## Files and regeneration

- `prototypes/inspired-source/app.js`: local data, render functions and interactions.
- `prototypes/inspired-source/styles.css`: tokens, desktop/mobile layouts, print and
  reduced-motion rules.
- `scripts/build-inspired-prototype.mjs`: embeds Phosphor icons, the existing Geist
  font, optimised existing images and a sample QR into the standalone HTML.
- `app/prototype/page.tsx`: serves that exact artifact in an isolated full-window
  frame so its styles and state do not alter the real application.

After editing the source, run `npm.cmd run prototype:build` on Windows (or
`npm run prototype:build` in another shell). Then reload the HTML file or `/prototype`.
Run `npm.cmd run build` to check the Next.js integration. No new package is needed.

Useful deep links: `/prototype#home`, `#insights`, `#modes`, `#events`, `#event`,
`#profile`, `#settings`, `#shop`, `#attendee`, `#people`, `#saved`, `#messages`,
and `#website`. The HTML file supports the same fragments when opened directly.

## Data boundaries

All identities and events are fictional sample records. The prototype makes no
network requests, calls no account APIs, sends no real messages, creates no real
events, changes no real settings and collects no payment. The QR points to a
reserved `.example` address. Product prices are clearly illustrative.

Only the appearance preference persists, under `scanme-inspired-theme`. Other
edits reset on reload. Reset demo restores the sample records and original photo.
A chosen photo is processed only by the page's FileReader and is not uploaded.
Exports and the keep-copy action are demonstrations using this local data.

## Verification

- JavaScript syntax check passed.
- The colour/motion pass also passed model-level checks for all thirteen views,
  unchanged renders without repeated entrances, reader/Mode/bookmark animation
  triggers, accepting a request, pause/resume and cancellation, system reduced
  motion, dark appearance, and a missing Web Animations implementation. These
  checks instrument the animation calls; they do not verify rendered motion.
- Model-level interaction checks rendered all thirteen views and exercised inbox
  read/archive/undo, Mode switching, accepting a request into a chat, safe rendering
  of entered chat text, attendee edits and preview, event draft creation and visible
  guest addition, directory filtering, saving/unsaving, profile edits, shop filters,
  dark-mode switching and resetting the original sample attendee.
- Local HTTP checks returned 200 for the updated `/prototype`, with its new title,
  frame and picture-inspired content, on the existing local app servers.
- A fresh production `next start` served `/prototype` with HTTP 200 and its embedded
  HTML matched the standalone artifact byte for byte. The temporary check server
  was stopped afterward.
- Central text and control pairs pass 4.5:1 contrast: body text 15.70:1 light /
  12.97:1 dark; metadata on selected rows 4.94:1 / 5.55:1; primary buttons
  9.62:1 / 10.28:1; lime active navigation 9.68:1.
- The artifact is approximately 1 MB, with no external runtime scripts or fonts.

Browser preview and the Windows helper could not initialise for the colour/motion
pass: both returned "The system cannot find the path specified. (os error 3)".
Screenshots, actual browser layout/motion, native dialog focus and Lighthouse
remain unverified. The model checks do not replace visual browser QA.
