import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as Icons from '@phosphor-icons/react/dist/ssr'
import QRCode from 'qrcode'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const names = ['Tray', 'SquaresFour', 'CalendarBlank', 'UserCircle', 'QrCode', 'ChartLineUp', 'MagnifyingGlass', 'SlidersHorizontal', 'CaretLeft', 'CaretRight', 'X', 'Check', 'CheckCircle', 'Archive', 'BookmarkSimple', 'Copy', 'ShareNetwork', 'Sun', 'Moon', 'GearSix', 'Storefront', 'Plus', 'MapPin', 'UsersThree', 'Handshake', 'Ghost', 'IdentificationCard', 'Sparkle', 'Briefcase', 'Eye', 'Pause', 'Play', 'PaperPlaneTilt', 'EnvelopeSimple', 'LinkedinLogo', 'Globe', 'PencilSimple', 'ArrowCounterClockwise', 'Info', 'Bell', 'LockSimple', 'DotsThree', 'ArrowUpRight']
const icons = Object.fromEntries(names.map(name => [name, renderToStaticMarkup(createElement(Icons[name], { size: 22, weight: 'regular', 'aria-hidden': true, focusable: false }))]))
const images = {}
for (const [key, file] of Object.entries({ cards: 'code-cards', patch: 'patch-kit', badges: 'event-badges' })) {
  const bytes = await sharp(await readFile(new URL(`public/images/shop/${file}.webp`, root))).resize({ width: 480 }).webp({ quality: 75 }).toBuffer()
  images[key] = `data:image/webp;base64,${bytes.toString('base64')}`
}
images.qr = await QRCode.toDataURL('https://scanme.example/mobile-concept', { width: 320, margin: 2, color: { dark: '#143e32', light: '#ffffff' } })
const [css, js, font] = await Promise.all([
  readFile(new URL('prototypes/mobile-source/styles.css', root), 'utf8'),
  readFile(new URL('prototypes/mobile-source/app.js', root), 'utf8'),
  readFile(new URL('app/fonts/GeistVF.woff', root)),
])
const data = JSON.stringify({ icons, images }).replaceAll('<', '\\u003c')
const html = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>ScanMe · Mobile concept</title><style>@font-face{font-family:Geist;src:url(data:font/woff;base64,${font.toString('base64')}) format('woff');font-weight:100 900;font-display:swap}${css}</style></head><body><a href="#screen" class="skip">Skip to app</a><aside id="review"></aside><div class="device" id="device"><div class="prototype-note">Interactive concept <span>·</span> Sample data only</div><header id="app-header"></header><main id="screen" tabindex="-1"></main><nav id="tabbar" aria-label="Main navigation"></nav></div><dialog id="sheet" aria-labelledby="sheet-title"></dialog><div id="toast" role="status" aria-live="polite"></div><noscript>Please enable JavaScript to explore this interactive prototype.</noscript><script>globalThis.MOBILE_ASSETS=${data};</script><script>${js.replaceAll('</script', '<\\/script')}</script></body></html>`
await writeFile(new URL('prototypes/ScanMe_Mobile_Prototype.html', root), html)
console.log(`Built ScanMe_Mobile_Prototype.html (${Math.round(Buffer.byteLength(html) / 1024)} KiB), fully self-contained.`)
