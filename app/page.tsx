import Image from 'next/image'
import Link from 'next/link'
import { CalendarBlank, IdentificationCard, Plus, UsersThree } from '@phosphor-icons/react/dist/ssr'
import { MarketingFooter } from '@/components/MarketingFooter'
import { MarketingHeader } from '@/components/MarketingHeader'
import { RouteMotion } from '@/components/ui/RouteMotion'
import { eventSalesOpen } from '@/lib/sales'
import gathering from '@/prototype-assets/scanme-creator-social.png'
import ownerPortrait from '@/prototype-assets/scanme-creator-woman.png'

const steps = [
  { icon: CalendarBlank, title: 'Set the scene', body: 'Create an event and choose the questions that help your guests connect.' },
  { icon: IdentificationCard, title: 'Give everyone a tag', body: 'Print numbered QR badges. Guests add their own introduction, with no account needed.' },
  { icon: UsersThree, title: 'Let the room connect', body: 'Find people by their badge, send a hello and keep a private shortlist when networking is enabled.' },
] as const

// Reads the sales switch at request time so the page never promises publishing while it is closed.
export const dynamic = 'force-dynamic'

export default function HomePage() {
  const eventsOpen = eventSalesOpen()
  return <>
    <MarketingHeader />
    <main><RouteMotion className="marketing-main">
      <section className="marketing-hero">
        <div>
          <h1>Make room for<br />the next <span className="hero-coral">hello.</span></h1>
          <p>Give every guest a way to be seen, and every conversation a place to start.</p>
          <div className="flex flex-wrap gap-3"><Link href="/signup" className="action-primary"><Plus size={18} />Create an event</Link><Link href="/how-it-works" className="action-secondary">See how it works</Link></div>
        </div>
        <div className="marketing-hero-photo"><Image src={gathering} alt="People connecting at a creative event" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>
      </section>
      <section id="events" className="marketing-how">
        <h2>Less admin. More introductions.</h2>
        <p>From the first invitation to the last follow-up.</p>
        <div className="marketing-steps">{steps.map(step => <article key={step.title}><span className="step-icon"><step.icon size={23} /></span><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-5"><p className="text-sm text-[var(--muted)]">{eventsOpen ? 'Build and preview your event for free. Publishing is a one-off payment per event, priced by how many guests you expect.' : 'Build and preview your event for free. Publishing events opens soon.'}</p><Link href="/plans" className="text-sm font-semibold text-[var(--accent)] underline underline-offset-4">Compare plans</Link></div>
      </section>
      <section id="keepsake" className="marketing-personal">
        <div className="marketing-personal-photo"><Image src={ownerPortrait} alt="A creator wearing a permanent ScanMe QR code" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover object-[50%_25%]" /></div>
        <div><h2>A little more you.<br />Wherever you go.</h2><p>Introduce yourself, share what you make or collect honest feedback. Your permanent code changes with you.</p><Link href="/signup" className="action-primary">Create your personal code</Link><p className="!mb-0 !mt-4 !text-sm">Print it once. Choose what people see whenever your plans change.</p></div>
      </section>
    </RouteMotion></main>
    <MarketingFooter />
  </>
}
