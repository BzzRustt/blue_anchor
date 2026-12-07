/**
 * The one place prices and the introductory offer are defined. Proposed release prices, subject to owner approval.
 * Event packages stay in lib/event-packages.ts (same rule: change prices there only) and are re-exported here.
 * Public event prices stay undiscounted. The assisted company pilot is a manual offer, never self-service checkout.
 * VAT is an open owner decision: nothing here adds tax, and prices are shown as the final consumer price.
 */
export { EVENT_PACKAGES, TOP_UPS, TOP_UP_MAX_CAPACITY, findPackage, findTopUp, formatPence } from './event-packages.ts'

export const PRO = { monthlyPence: 900, annualPence: 9000, introFirstInvoicePence: 450, currency: 'gbp', interval: 'month' } as const
export const ASSISTED_PILOT = { pricePence: 14900, selfService: false } as const

/**
 * Introductory-price window. INTRO_PRICE_ENDS_AT is an ISO timestamp WITH offset (e.g. 2026-12-31T23:59:59+00:00 in winter,
 * +01:00 in summer) and INTRO_PRICE_APPROVED must be "true". Both are unset by default, so the offer is closed until the
 * owner starts it after paid launch is authorised.
 */
export function introWindow(env: Record<string, string | undefined> = process.env): { endsAt: Date } | null {
  if (env.INTRO_PRICE_APPROVED !== 'true') return null
  const raw = env.INTRO_PRICE_ENDS_AT
  if (!raw || !/(Z|[+-]\d{2}:\d{2})$/.test(raw)) return null // an offset is mandatory: no guessing the time zone
  const endsAt = new Date(raw)
  return Number.isNaN(endsAt.getTime()) ? null : { endsAt }
}

/** Server-side eligibility: window open, and this account has never redeemed the offer. */
export function introEligible(input: { now: Date; redeemedAt: Date | null; window: { endsAt: Date } | null }): boolean {
  return Boolean(input.window) && !input.redeemedAt && input.now.getTime() < input.window!.endsAt.getTime()
}

/** The exact UK-time deadline to show customers, e.g. "31 December 2026, 11:59pm". */
export const formatUkDeadline = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(d).replace(' at ', ', ')
