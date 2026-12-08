import type { Metadata } from 'next'
import Link from 'next/link'
import { Callout } from '@/components/Callout'
import { LegalDoc } from '@/components/LegalDoc'
import { LEGAL } from '@/lib/legal'

export const metadata: Metadata = { title: 'Privacy notice' }

export default function PrivacyPage() {
  const mail = <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
  return (
    <LegalDoc title="Privacy notice" intro="This explains what personal information ScanMe collects, why, who sees it, how long we keep it, and your rights under UK data protection law (the UK GDPR and the Data Protection Act 2018, as amended by the Data (Use and Access) Act 2025).">
      <Callout title="Summary">
        <p>ScanMe gives people a QR profile and helps attendees connect at events. What another person can see depends on your visibility settings and what you choose to share. If you send a response or message, the person it is addressed to can read it.</p>
        <p>To ask about your information or make a complaint, email <a href={`mailto:${LEGAL.privacyEmail || LEGAL.contactEmail}`}>{LEGAL.privacyEmail || LEGAL.contactEmail}</a>.</p>
      </Callout>

      <section className="grid gap-3">
        <h2>Who we are</h2>
        <p>{LEGAL.operator ? <>ScanMe is run by <strong>{LEGAL.operator}</strong>.</> : 'ScanMe is run from the United Kingdom.'} We are the &ldquo;controller&rdquo; of account holders&apos; and visitors&apos; information, except where we act for an event organiser (see &ldquo;Event attendees&rdquo;).{LEGAL.icoNumber ? <> ICO registration number: {LEGAL.icoNumber}.</> : null} Contact us at {mail}.</p>
      </section>

      <section className="grid gap-3">
        <h2>What we collect, and why</h2>
        <ul className="grid gap-2">
          <li><strong>Account holders:</strong> name, email, a password stored only as a hash (or your Google sign-in identifier if you choose Google), sign-in records, and the profile details you choose to add (role, links, bio, photo link). Why: to run your account and show your chosen details on the Mode you pick. Basis: contract.</li>
          <li><strong>Visitors who scan a code:</strong> the answers and messages you choose to send, any contact details you choose to give, simple visit and link-click counts, a random browser identifier (see Cookies and similar technologies) and a one-way hashed device identifier made from your IP address (we do not store the raw IP address of visitors). The person you send a response to receives your answers and any contact details you chose to include. Why: to deliver your message, show the owner basic statistics and limit spam. Basis: legitimate interests (you choose to send; we keep it minimal).</li>
          <li><strong>Event attendees:</strong> name, email (needed to join by yourself, so we can send your personal link; an organiser may add you without one), event card answers, tag number, check-in time, messages and saved people within the event, and a log of badge look-ups. Why: to run the event and its networking, and stop badge numbers being harvested. Basis: see below.</li>
          <li><strong>Payments:</strong> amount, package, status and Stripe reference. Your card details go to Stripe and never reach us. Why: take payment and keep accounts. Basis: contract and legal obligation.</li>
          <li><strong>Safety reports</strong> you send about another person, and the content reported. Why: safety and legal duties. Basis: legitimate interests and legal obligation.</li>
          <li><strong>Technical data for account holders:</strong> a sign-in cookie, and sign-in records that include the IP address and browser details of each signed-in session, kept to keep your account secure. Basis: legitimate interests.</li>
          <li><strong>Roster imports and event cards:</strong> if an organiser imports a roster, the names and emails in it are held for that event. An attendee card shows only what the attendee&apos;s visibility setting allows (full card, name only, or hidden).</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Event attendees: who is responsible</h2>
        <p>The <strong>event organiser</strong> decides who is invited and what is asked, so for the attendee list and card answers the organiser is the controller and we are their processor, acting only on their instructions. Organisers must have a lawful reason to give us attendee details and must tell attendees they are using ScanMe. Organisers cannot read attendee messages, saved lists or reports. If an attendee gave no email address, the organiser can create a personal sign-in link to hand to them in person; anyone holding that link can open that attendee&apos;s card and messages until the event closes. For networking features you choose to use as an attendee (messages, saved people), we handle your information to provide the service you asked for. You choose whether your card is shown in full, by name only, or hidden.</p>
      </section>

      <section className="grid gap-3">
        <h2>Who we share it with</h2>
        <p>We do not sell personal information and we show no advertising. We use these service providers (processors) to run ScanMe: Neon (database), Netlify (hosting), Resend (email), Stripe (payments), and Google (only if you choose Google sign-in). They may only use your information to provide their service to us. Some are based outside the UK; where information leaves the UK we rely on approved safeguards such as the UK&ndash;US data bridge or standard contractual clauses. We may disclose information when the law requires it or to protect people from harm.</p>
      </section>

      <section className="grid gap-3">
        <h2>How long we keep it</h2>
        <ul className="grid gap-2">
          <li>Accounts and profiles: until you delete your account (Settings, then delete account).</li>
          <li>Personal responses: Free accounts see the last 30 days in the app; responses are deleted when you delete your account.</li>
          <li>Event data: attendee access closes 48 hours after the event ends. Event data is then deleted when the organiser deletes the event or the account is deleted. If you link your event card to your own ScanMe account, you can keep reading the conversations you accepted after the event closes. Saved people and unanswered requests are not kept. You can no longer read them once the organiser deletes the event or their account, the event data is deleted under our retention period, or you delete your account.</li>
          <li>Payment records: we keep the records we must keep for tax and accounting even after an account or event is deleted. The retention period is confirmed in this notice before paid sales open.</li>
          <li>Safety reports: kept for as long as needed to deal with them and any follow-up.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2>Cookies and similar technologies</h2>
        <p>We use no advertising or third-party tracking. We store a sign-in cookie, a signed attendee cookie, a theme setting and, on QR pages, a random browser identifier. The full list, with purposes and lifetimes, is in the <Link href="/cookies">Cookie and storage notice</Link>. Stripe may set its own cookies on its payment pages.</p>
      </section>

      <section className="grid gap-3">
        <h2>Your rights</h2>
        <Callout title="Right to object">
          <p>You can object to processing that relies on our legitimate interests, and to direct marketing at any time. Optional marketing is never part of signing up or buying.</p>
        </Callout>
        <p>You can ask to see, correct, delete or move your information, and to object to or restrict how we use it. Account holders can download their data and delete their account from <Link href="/app/settings">Settings</Link>. Attendees can remove their card from the event page. To use any right, or to ask a question or make a complaint, email {mail}; we will acknowledge a complaint within 30 days and reply without undue delay. You can also complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk/make-a-complaint/" rel="noreferrer">ico.org.uk</a> (0303 123 1113).</p>
      </section>

      <section className="grid gap-3">
        <h2>Children</h2>
        <p>ScanMe is for people aged {LEGAL.minimumAge} and over. We do not knowingly collect information from younger children; if you think we have, tell us and we will delete it.</p>
      </section>

      <section className="grid gap-3">
        <h2>Security and changes</h2>
        <p>Data is protected by access controls in the database, encrypted connections, hashed passwords and tokens, and rate limits. No system is perfectly secure; if a breach puts people at risk we will tell the people affected and the ICO as the law requires. We will update this notice when our practices change and show the date at the top. See also our <Link href="/terms">Terms of use</Link>.</p>
      </section>
    </LegalDoc>
  )
}
