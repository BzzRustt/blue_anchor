import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as Phosphor from '@phosphor-icons/react/dist/ssr'
import sharp from 'sharp'
import QRCode from 'qrcode'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'prototypes', 'inspired-source')
const assets = {
  owner: 'prototype-assets/scanme-creator-woman.png',
  man: 'prototype-assets/scanme-owner.png',
  gathering: 'prototype-assets/scanme-creator-social.png',
  hero: 'prototype-assets/scanme-hero-clear-v3.png',
  patch: 'public/images/shop/patch-kit.webp',
  shirt: 'public/images/shop/code-shirt.webp',
  cards: 'public/images/shop/code-cards.webp',
  tags: 'public/images/shop/tap-scan-tags.webp',
  badges: 'public/images/shop/event-badges.webp',
  tables: 'public/images/shop/event-table-cards.webp',
}
const images = Object.fromEntries(await Promise.all(Object.entries(assets).map(async ([key, file]) => {
  const image = await sharp(path.join(root, file)).resize({ width: key === 'owner' || key === 'man' ? 640 : 1000, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer()
  return [key, `data:image/webp;base64,${image.toString('base64')}`]
})))
const names = ['Scan', 'House', 'SquaresFour', 'CalendarBlank', 'Storefront', 'UserCircle', 'Question', 'Sun', 'Moon', 'Desktop', 'ArrowCounterClockwise', 'QrCode', 'Eye', 'SlidersHorizontal', 'EnvelopeSimple', 'ChartLineUp', 'MagnifyingGlass', 'Archive', 'DotsThree', 'CaretDown', 'CaretRight', 'CaretLeft', 'CaretUp', 'Check', 'X', 'Copy', 'ShieldCheck', 'Handshake', 'IdentificationCard', 'Ghost', 'Sparkle', 'Briefcase', 'Plus', 'MapPin', 'UsersThree', 'LinkSimple', 'BookmarkSimple', 'ChatCircle', 'Clock', 'LockSimple', 'DownloadSimple', 'GearSix', 'Bell', 'CreditCard', 'SignOut', 'Flag', 'Prohibit', 'PencilSimple', 'ImageSquare', 'InstagramLogo', 'LinkedinLogo', 'Globe', 'Play', 'Crown', 'Printer', 'Ticket', 'CheckCircle', 'PaperPlaneTilt', 'List', 'ShareNetwork', 'Trash', 'ArrowUp', 'ArrowDown']
names.push('Info', 'Pause');
const icons = Object.fromEntries(names.map(name => {
  if (!Phosphor[name]) throw new Error(`Missing Phosphor icon ${name}`)
  return [name, renderToStaticMarkup(createElement(Phosphor[name], { size: 20, weight: 'regular', 'aria-hidden': true, focusable: false }))]
}))
icons.BookmarkFill = renderToStaticMarkup(createElement(Phosphor.BookmarkSimple, { size: 20, weight: 'fill', 'aria-hidden': true, focusable: false }));
const [css, js, font] = await Promise.all([
  readFile(path.join(source, 'styles.css'), 'utf8'),
  readFile(path.join(source, 'app.js'), 'utf8'),
  readFile(path.join(root, 'app/fonts/GeistVF.woff')),
])
images.qr = await QRCode.toDataURL('https://scanme.example/prototype/design-night', { width: 360, margin: 2, color: { dark: '#103d30', light: '#fdfefd' } })
const safeJSON = JSON.stringify({ images, icons }).replaceAll('<', '\\u003c')
const html = `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>ScanMe · Colour & motion prototype</title>
<style>@font-face{font-family:Geist;src:url(data:font/woff;base64,${font.toString('base64')}) format('woff');font-weight:100 900;font-display:swap}${css}</style></head>
<body><a class="skip-link" href="#main">Skip to content</a><div id="app"></div><dialog id="dialog" aria-labelledby="dialog-title"></dialog><div id="toast" role="status" aria-live="polite"></div><noscript>This interactive prototype needs JavaScript.</noscript>
<script>globalThis.PREVIEW_ASSETS=${safeJSON};</script><script>${js.replaceAll('</script', '<\\/script')}</script></body></html>`
const output = path.join(root, 'prototypes', 'ScanMe_Inspired_Prototype.html')
await mkdir(path.dirname(output), { recursive: true })
await writeFile(output, html)
await writeFile(path.join(root, 'prototypes', 'ScanMe_Animated_Prototype.html'), html)
console.log(`Built ${path.relative(root, output)} (${Math.round(Buffer.byteLength(html) / 1024)} KiB). No external runtime dependencies.`)
