import type { Metadata } from 'next'
import QRCode from 'qrcode'
import { RefreshPrototype } from '../refresh-prototype'

export const metadata: Metadata = { title: 'Previous UI exploration', robots: { index: false, follow: false } }

export default async function PreviousPrototypePage() {
  const qrImage = await QRCode.toDataURL('https://scanme.example/demo/miles', { width: 400, margin: 3, color: { dark: '#20372b', light: '#fcfdfb' } })
  return <RefreshPrototype qrImage={qrImage} />
}
