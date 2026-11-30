import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalDoc } from '@/components/LegalDoc'
import { Callout } from '@/components/Callout'
import { LEGAL } from '@/lib/legal'

export const metadata: Metadata = { title: 'Organiser data processing agreement' }

export default function DpaPage() {
  const operator = LEGAL.operator || 'ScanMe'
  return (
    <LegalDoc title="Organiser data processing agreement" intro={`This agreement applies where ${operator} processes personal data on behalf of an event organiser. It forms part of the organiser's contract with us. To keep a copy, use your browser's Print option and choose Save as PDF.`}>
      <Callout title="Who is responsible for what">
        <p>For an event&apos;s attendee list, registration answers, badges and check-in, the <strong>organiser is the controller</strong> and ScanMe is the processor. For ScanMe&apos;s own accounts, billing, security and safety work, ScanMe decides the purpose and the <Link href="/privacy">Privacy notice</Link> applies.</p>
      </Callout>

      <section className="grid gap-3">
        <h2>1. Scope and instructions</h2>
        <p>For the life of the event contract and the agreed export and deletion period, ScanMe hosts, transmits and deletes the organiser&apos;s attendee roster, registration, badge, check-in and related records to run the organiser&apos;s event. The people concerned are attendees, prospective attendees and organiser contacts. The organiser decides its lawful basis, gives attendees their notice and gives instructions. ScanMe processes the data only on the organiser&apos;s documented instructions, including about transfers, unless the law requires otherwise, and tells the organiser promptly if it thinks an instruction breaches data protection law.</p>
      </section>

      <section className="grid gap-3">
        <h2>2. Confidentiality and security</h2>
        <p>ScanMe limits access to people who are bound by confidentiality and uses measures suited to the risk. These include access controls in the database, encrypted connections, hashed passwords and access tokens, and rate limits.</p>
      </section>

      <section className="grid gap-3">
        <h2>3. Sub-processors</h2>
        <p>The organiser gives general written authorisation for these providers: Neon (database), Netlify (hosting), Resend (email) and Stripe (payments, for organiser billing only). ScanMe has contracts with them that give equivalent protection and stays responsible for their performance. {LEGAL.contactEmail && <>Ask <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> for the current list.</>}</p>
      </section>

      <section className="grid gap-3">
        <h2>4. Help with rights, breaches and assessments</h2>
        <p>ScanMe passes on attendee rights requests it receives for the organiser&apos;s data, and helps with them, with security and with impact assessments as far as it can given what it holds. It tells the organiser without undue delay after becoming aware of a personal data breach affecting that data, gives the details it has and helps put it right.</p>
      </section>

      <section className="grid gap-3">
        <h2>5. Return and deletion</h2>
        <p>When the services end, the organiser can choose to have the data returned or deleted, and ScanMe deletes remaining copies unless the law requires it to keep them. Organisers can delete an event from the app, which removes its attendee records.</p>
      </section>

      <section className="grid gap-3">
        <h2>6. Evidence and audits</h2>
        <p>ScanMe gives the organiser the information reasonably needed to show compliance and allows and helps with audits by the organiser or its auditor. To use these rights, write to <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>.</p>
      </section>
    </LegalDoc>
  )
}
