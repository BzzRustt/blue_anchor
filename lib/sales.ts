/**
 * New-sales switches. Both are OFF unless the env var is exactly "true" AND the payment config is complete,
 * so a missing or half-set configuration can never open sales. They gate only NEW Checkout sessions:
 * the billing portal, cancellation, refunds, account deletion and the webhook never read them.
 */
import { proConfigured, stripeConfigured } from './stripe.ts'

export const proSalesOpen = () => process.env.SALES_PRO_ENABLED === 'true' && proConfigured()
export const eventSalesOpen = () => process.env.SALES_EVENTS_ENABLED === 'true' && stripeConfigured()
