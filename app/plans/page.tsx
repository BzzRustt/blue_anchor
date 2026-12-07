import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarCheck, Check, Sparkle, UsersThree } from '@phosphor-icons/react/dist/ssr'
import { MarketingFooter } from '@/components/MarketingFooter'
import { MarketingHeader } from '@/components/MarketingHeader'
import { EVENT_PACKAGES, PRO, TOP_UPS, formatPence, formatUkDeadline } from '@/lib/pricing'
import { eventSalesOpen, introOfferFor, proSalesOpen } from '@/lib/sales'

export const metadata: Metadata = { title: 'Plans' }
// Reads payment settings at request time, so the page always agrees with the Profile page.
export const dynamic = 'force-dynamic'

// Pro is shown as a price only when Pro checkout is switched on (same switch as the Profile page).
const plans = (proOn: boolean) => [
  { name: 'Free', price: '£0', unit: 'forever', note: 'One permanent code for everyday sharing.', features: ['Basic, Networking and Incognito Modes', 'Personal inbox with read, archive, report and block', 'Visits, responses and link clicks for the last 7 days', '30 days of response history'] },
  { name: 'Pro', price: proOn ? formatPence(PRO.monthlyPence) : 'Soon', unit: proOn ? 'a month, renews until cancelled' : 'not open yet', note: 'For people who share their work.', featured: true, features: ['Everything in Free', 'Creator and Portfolio Modes', 'Unlimited response history'] },
]

export default function PlansPage() {
  // Same switches the server actions enforce, so what this page shows is what can actually be bought.
  const proOn = proSalesOpen()
  const paymentsOn = eventSalesOpen()
  const intro = introOfferFor(null) // what a brand-new account would be offered
  const annualOn = proOn && Boolean(process.env.STRIPE_PRO_ANNUAL_PRICE_ID)
  return (
    <>
      <MarketingHeader />
      <main className="site-shell flex min-h-[calc(100dvh-72px)] flex-col justify-center gap-12 py-10">
        <section>
          <h1 className="text-5xl font-extrabold leading-none tracking-[-.065em] md:text-7xl">Start free.</h1>
          <p className="mt-4 text-lg text-[var(--muted)]">One account for your personal code and your events. No ads, ever.</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{proOn ? 'Everyone starts on Free. Upgrade to Pro any time from your Profile.' : 'Pro is not open yet. Everyone starts on Free.'}</p>
          {intro && <p className="mt-2 text-sm font-semibold text-[var(--ink)]">Introductory price. {formatPence(PRO.introFirstInvoicePence)} for your first month, then {formatPence(PRO.monthlyPence)} a month until cancelled. Monthly plan only, for new Pro subscribers who sign up by {formatUkDeadline(intro.endsAt)} (UK time).</p>}
          {annualOn && <p className="mt-2 text-sm text-[var(--muted)]">Prefer to pay yearly? Pro is {formatPence(PRO.annualPence)} a year, which is two months free.</p>}
          <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-2">
            {plans(proOn).map((plan) => (
              <article key={plan.name} className={`flex flex-col rounded-[20px] border p-7 md:p-8 ${plan.featured ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[var(--shadow)]' : 'border-[var(--line)] bg-[var(--surface-strong)]'}`}>
                <span className={`grid h-14 w-14 place-items-center rounded-[16px] ${plan.featured ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface-muted)] text-[var(--accent-strong)]'}`}>{plan.featured ? <Sparkle size={26} weight="bold" /> : <UsersThree size={26} weight="bold" />}</span>
                <h2 className="mt-6 text-3xl font-extrabold">{plan.name}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{plan.note}</p>
                <div className="mt-6 flex items-end gap-2"><strong className="text-5xl font-extrabold tracking-[-.065em]">{plan.price}</strong><span className="pb-2 text-sm text-[var(--muted)]">{plan.unit}</span></div>
                <div className="mt-6 grid gap-3">{plan.features.map((feature) => <p key={feature} className="flex items-center gap-3 text-sm text-[var(--muted)]"><Check size={18} weight="bold" className="shrink-0 text-[var(--accent)]" />{feature}</p>)}</div>
                <div className="mt-auto pt-8">{plan.featured ? (proOn && <Link className="action-primary w-full" href="/app/profile#plan">Upgrade in your Profile</Link>) : <Link className="action-secondary w-full" href="/signup">Start free</Link>}</div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="flex items-center gap-3 text-3xl font-extrabold tracking-[-.04em]"><CalendarCheck size={30} weight="bold" className="text-[var(--accent)]" />Events: pay per event</h2>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">Create and preview an event for free. Pay once to publish it; the package sets how many attendees can join. Badges, check-in, attendee cards and networking are included.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {EVENT_PACKAGES.map((p) => (
              <article key={p.key} className="rounded-[20px] border border-[var(--line)] bg-[var(--surface-strong)] p-6">
                <h3 className="font-extrabold">{p.name}</h3>
                <p className="mt-3 text-4xl font-extrabold tracking-[-.05em]">{paymentsOn ? formatPence(p.pricePence) : 'Soon'}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{paymentsOn ? 'per event' : 'publishing opens soon'}</p>
              </article>
            ))}
          </div>
          {paymentsOn && <p className="mt-4 text-sm text-[var(--muted)]">Need a few more places later? Top up a published event: {TOP_UPS.map((t) => `${t.name} for ${formatPence(t.pricePence)}`).join(', ')}.</p>}
          <p className="mt-3 text-xs text-[var(--faint)]">{paymentsOn ? 'Prices are in pounds sterling. Paying publishes the event straight away; see our Terms for refunds and cancellation.' : 'Payments are not switched on yet.'}</p>
        </section>
      </main>
      <MarketingFooter />
    </>
  )
}
