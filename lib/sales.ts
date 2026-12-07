/**
 * New-sales switches. Both are OFF unless the env var is exactly "true" AND the payment config is complete,
 * so a missing or half-set configuration can never open sales. They gate only NEW Checkout sessions:
 * the billing portal, cancellation, refunds, account deletion and the webhook never read them.
 */
import { introEligible, introWindow } from './pricing.ts'
import { proConfigured, stripeConfigured } from './stripe.ts'

export const proSalesOpen = () => process.env.SALES_PRO_ENABLED === 'true' && proConfigured()
export const eventSalesOpen = () => process.env.SALES_EVENTS_ENABLED === 'true' && stripeConfigured()

/**
 * The introductory first-month offer for this account, or null. Open only when the owner approved it with an exact UK-offset deadline,
 * the Stripe coupon id is configured, Pro sales are open, and the account has never had a subscription (no Stripe customer on file).
 */
export function introOfferFor(customerId: string | null, now = new Date()): { couponId: string; endsAt: Date } | null {
  const couponId = process.env.STRIPE_INTRO_COUPON_ID
  const window = introWindow()
  if (!couponId || !proSalesOpen() || !introEligible({ now, redeemedAt: customerId ? now : null, window })) return null
  return { couponId, endsAt: window!.endsAt }
}
