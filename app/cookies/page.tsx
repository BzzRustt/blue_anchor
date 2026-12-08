import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalDoc } from '@/components/LegalDoc'

export const metadata: Metadata = { title: 'Cookie and storage notice' }

const ROWS: { name: string; who: string; purpose: string; lasts: string }[] = [
  { name: 'Sign-in session (Better Auth cookies)', who: 'Account holders', purpose: 'Keeps you signed in and secures your account. A short-lived companion cookie caches the session for up to 5 minutes.', lasts: 'Up to 14 days' },
  { name: 'sm_att_… (signed attendee cookie)', who: 'Event attendees', purpose: 'Remembers your access to one event so you can open your card and messages.', lasts: 'Up to 30 days after your event access closes (access closes 48 hours after the event). It opens nothing once access has closed; the extra time only means a rescheduled event does not sign you out early.' },
  { name: 'scanme_guest', who: 'People who scan a QR code', purpose: 'A random identifier that links your scans, your response and your link clicks on that profile to one browser. It is used to deliver replies to the right browser, count visits and limit spam.', lasts: 'Up to 30 days' },
  { name: 'scanme-theme (browser storage)', who: 'Anyone', purpose: 'Remembers light or dark display.', lasts: 'Until you clear your browser data' },
  { name: 'scanme.qr-studio.design.v1 (browser storage)', who: 'Account holders using QR Studio', purpose: 'Saves your QR design choices on this device. Photos are never stored.', lasts: 'Until you clear your browser data' },
]

export default function CookiesPage() {
  return (
    <LegalDoc title="Cookie and storage notice" intro="This lists what ScanMe stores on your device, why, and for how long. We do not use advertising or analytics services from other companies, and we load no third-party scripts or fonts on ScanMe pages.">
      <section className="grid gap-3">
        <h2>What we store</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <caption className="sr-only">Cookies and browser storage used by ScanMe</caption>
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--ink)]">
                <th scope="col" className="py-2 pr-3">Name</th>
                <th scope="col" className="py-2 pr-3">Who it applies to</th>
                <th scope="col" className="py-2 pr-3">Purpose</th>
                <th scope="col" className="py-2">How long</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.name} className="border-b border-[var(--line)] align-top">
                  <th scope="row" className="py-2 pr-3 font-semibold text-[var(--ink)]">{r.name}</th>
                  <td className="py-2 pr-3">{r.who}</td>
                  <td className="py-2 pr-3">{r.purpose}</td>
                  <td className="py-2">{r.lasts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-3">
        <h2>Other companies</h2>
        <p>If you pay, Stripe&apos;s checkout page is run by Stripe and has its own cookie notice. If you choose Google sign-in, Google&apos;s own terms apply on its pages. ScanMe itself does not send your browsing to either of them.</p>
      </section>

      <section className="grid gap-3">
        <h2>Your choices</h2>
        <p>You can delete cookies and site data in your browser settings at any time. Doing so signs you out and forgets your theme and QR Studio choices. If you scan a code again afterwards, a new random identifier is created. See the <Link href="/privacy">Privacy notice</Link> for how scan and response information is used.</p>
      </section>
    </LegalDoc>
  )
}
