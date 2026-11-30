# Animated prototype integrated into the application

The real Next.js application now uses the visual direction from
`prototypes/ScanMe_Animated_Prototype.html`. The standalone prototype remains a
sample-data review tool; application pages retain their actual queries,
permissions, forms and server actions.

## Changes

- Public website: split photographic hero, coral headline accent, three concise
  event steps, personal-code section and a lighter footer.
- Owner workspace: pine navigation with a lime active tab, tighter page spacing,
  layered light/dark surfaces and restrained coral, blue, lavender and peach.
- Inbox: folders and search above a compact message list, clearer sender/avatar
  and Mode labels, unread indicators and a separate reader with independent
  scrolling. Incognito responses retain anonymous presentation.
- Modes and profile: coloured Mode tiles, phone-shaped visitor previews,
  collapsible profile sections and a draft preview that follows typed edits.
- Insights, events and shop: an actual visits/responses line chart, searchable
  organising/attending event rows and a compact shop feature banner.
- Attendee screens: wider desktop navigation, a mobile bottom navigation bar,
  people/request grids and clearer conversation bubbles.
- Motion: brief route, navigation, reader, preview and dialog transitions;
  operating-system reduced-motion preferences disable animation.

`app/ui-refresh.css` contains shared appearance tokens and layout rules.
`components/ui` provides shared Mode labels, avatars and route entrances.

## Validation

- Production Next.js build and TypeScript check passed.
- All 150 checkout unit tests passed, including four sender/excerpt/privacy regressions.
- The isolated UI release against published revision `7acb31c` passed all 140
  tests available in that source revision; newer billing/legal tests belong to
  the unpublished changes and are excluded from that release.
- Isolated-test production HTTP checks passed for the public homepage, built
  styles, synthetic organiser sign-in, seven owner workspace views and
  `/prototype`. No production records were created or edited by these checks.
- Core light/dark text pairs measured at least 4.5:1 contrast.
- Browser automation was unavailable (Windows native pipe error 2). Actual
  viewport rendering, visible motion and native focus remain unverified.
- Hosted comparison: `https://scanme.200boxes.com` returned the previous homepage
  ("Make networking more intentional") without the new `hero-coral` layout on
  30 November 2026. Signed-in hosted pages were not inspected: no production
  account session was available.

Commands used for isolated validation on Windows:

```powershell
npm.cmd test
$env:NEXT_DIST_DIR='node_modules/.cache/scanme-ui-review'
node scripts/with-test-env.mjs node node_modules/next/dist/bin/next build
$env:SCANME_TEST_PORT='3211'
node scripts/with-test-env.mjs node scripts/check-ui-refresh.mjs
```

The isolated build must never be deployed. A production release must use the
existing Netlify site's production environment and hosted application origin.
The release should contain the UI changes against the published source revision,
without incorporating unrelated, unpublished billing or legal work.
