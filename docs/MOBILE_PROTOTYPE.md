# ScanMe mobile concept

Review route: `/prototype/mobile`.
Standalone artifact: `prototypes/ScanMe_Mobile_Prototype.html`.
Rebuild: `node scripts/build-mobile-prototype.mjs`.
Editable sources: `prototypes/mobile-source/app.js` and `styles.css`.

This is a separate interactive concept with fictional people and in-memory state.
It does not call application APIs, alter accounts, send messages or take payments.
Reloading resets the sample data. The existing application and desktop prototype
retain their current navigation.

## Direction

Four stable, labelled destinations: Inbox, Modes, Events and You. Insights sits
beside the inbox; shop, profile and settings sit under You. A QR action is always
available in the top bar. Detail headers name their parent and current context;
event pages state the event and whether the user is organising or attending.

Dense, separated inbox rows replace large introduction cards. Unread messages use
weight, a small marker and a subtle tint. Mode colour is restricted to small labels.
Search, unread, saved and archived filters keep the message list manageable.
Each route remembers its scroll position, and filters survive opening a message.
Archive includes Undo. Filters and Mode switching use modal sheets.

The visual language retains pine/lime with muted coral, blue and violet. Motion
uses short opacity/translation transitions, with a reduced-motion alternative.
Desktop review displays a 390px app beside a design explanation; narrow screens
use the available viewport. Fields use 16px text and primary actions use at least
44px targets. Native dialogs provide focus containment and Escape dismissal.

## Interactive coverage

- Inbox: search, folder and Mode filters, message detail, save, mark unread,
  archive/restore with Undo, and contact information.
- Modes: all five Modes, visitor previews, demo activation and pause/resume.
- Events: organising/attending, event overview, guest list, connection requests,
  local chat, attendee pass, demo creation and code COFFEE to join the sample event.
- You: editable sample profile, light/dark appearance, insights periods, product
  browsing, notification preference and explanatory account/privacy sheets.
- QR: sample QR and clearly identified demo links, with clipboard fallback.

## Pattern references

- [Material navigation](https://m2.material.io/design/navigation/): a small stable
  set of primary destinations and explicit movement back up a hierarchy.
- [Gmail inbox layouts](https://support.google.com/mail/answer/18522?co=GENIE.Platform%3DAndroid&hl=en):
  focused inbox views such as unread and saved/important messages.

These informed the interaction principles. This is an original ScanMe layout,
using the repository's font, icon library and existing product imagery.

## Validation

The generated file embeds its font, icons, product thumbnails and sample QR. No
external runtime library or service is required (approximately 245 KiB total).
JavaScript syntax, Next production build and TypeScript checks passed. The file
is present in the new route's deployment trace. The standalone preview returned
HTTP 200. Production render checks passed for the new mobile route, the existing
desktop prototype, seven account screens and the public page. A first run failed
on three account screens; the diagnostic retry passed without source changes.

Visual and browser interaction review remains incomplete: Computer Use could not
inspect the minimized ScanMe window. An attempt to bind another unrelated window
was rejected by automatic approval review; no other window was accessed. Restore
the intended ScanMe browser window to continue visual and interaction checks.
