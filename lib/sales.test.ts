import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { eventSalesOpen, proSalesOpen } from './sales.ts'
import { closeStripeBilling, hasOpenSubscription } from './stripe.ts'

const KEYS = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRO_PRICE_ID', 'SALES_PRO_ENABLED', 'SALES_EVENTS_ENABLED']
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]))
afterEach(() => { for (const k of KEYS) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]) })
const fullConfig = () => Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x', STRIPE_PRO_PRICE_ID: 'price_x' })

test('sales are closed by default, even with full payment config', () => {
  fullConfig()
  delete process.env.SALES_PRO_ENABLED
  delete process.env.SALES_EVENTS_ENABLED
  assert.equal(proSalesOpen(), false)
  assert.equal(eventSalesOpen(), false)
})

test('a switch alone does not open sales without payment config', () => {
  for (const k of ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRO_PRICE_ID']) delete process.env[k]
  Object.assign(process.env, { SALES_PRO_ENABLED: 'true', SALES_EVENTS_ENABLED: 'true' })
  assert.equal(proSalesOpen(), false)
  assert.equal(eventSalesOpen(), false)
})

test('the switches are independent and need exactly "true"', () => {
  fullConfig()
  Object.assign(process.env, { SALES_PRO_ENABLED: 'true', SALES_EVENTS_ENABLED: '1' })
  assert.equal(proSalesOpen(), true)
  assert.equal(eventSalesOpen(), false)
})

// A tiny fake Stripe: routes by method + path, records calls.
type Call = { method: string; path: string }
function fakeStripe(routes: Record<string, { status?: number; json?: unknown }>) {
  const calls: Call[] = []
  const fetch = async (url: string, init: { method?: string }) => {
    const path = url.replace('https://api.stripe.com/v1/', '')
    const method = init.method ?? 'GET'
    calls.push({ method, path })
    const hit = Object.entries(routes).find(([k]) => `${method} ${path}`.startsWith(k))?.[1] ?? { status: 404, json: {} }
    const status = hit.status ?? 200
    return { ok: status < 300, status, json: async () => hit.json ?? {} }
  }
  return { fetch, calls }
}

test('hasOpenSubscription: null (do not open Checkout) when Stripe cannot be asked', async () => {
  const s = fakeStripe({ 'GET subscriptions?': { status: 500 } })
  assert.equal(await hasOpenSubscription('u1', 'cus_1', 'sk_test_x', s.fetch), null)
})

test('hasOpenSubscription: finds a subscription by user metadata when no customer id is stored yet', async () => {
  const s = fakeStripe({ 'GET subscriptions/search': { json: { data: [{ id: 'sub_1', status: 'active' }] } } })
  assert.equal(await hasOpenSubscription('u1', null, 'sk_test_x', s.fetch), true)
})

test('hasOpenSubscription: ended subscriptions do not block a new one', async () => {
  const s = fakeStripe({ 'GET subscriptions': { json: { data: [{ id: 'sub_old', status: 'canceled' }] } } })
  assert.equal(await hasOpenSubscription('u1', 'cus_1', 'sk_test_x', s.fetch), false)
})

test('closeStripeBilling cancels open subscriptions and expires open Checkouts', async () => {
  const s = fakeStripe({
    'GET subscriptions?': { json: { data: [{ id: 'sub_1', status: 'active' }, { id: 'sub_2', status: 'canceled' }] } },
    'GET subscriptions/search': { json: { data: [{ id: 'sub_1', status: 'active' }] } },
    'DELETE subscriptions/sub_1': {},
    'GET checkout/sessions?': { json: { data: [{ id: 'cs_1' }] } },
    'POST checkout/sessions/cs_1/expire': {},
  })
  assert.equal(await closeStripeBilling('u1', 'cus_1', 'sk_test_x', s.fetch), true)
  assert.deepEqual(s.calls.filter((c) => c.method !== 'GET').map((c) => `${c.method} ${c.path}`), ['DELETE subscriptions/sub_1', 'POST checkout/sessions/cs_1/expire'])
})

test('closeStripeBilling treats an already-gone subscription as done (safe retry)', async () => {
  const s = fakeStripe({
    'GET subscriptions?': { json: { data: [{ id: 'sub_1', status: 'active' }] } },
    'GET subscriptions/search': { json: { data: [] } },
    'DELETE subscriptions/sub_1': { status: 404 },
    'GET checkout/sessions?': { json: { data: [] } },
  })
  assert.equal(await closeStripeBilling('u1', 'cus_1', 'sk_test_x', s.fetch), true)
})

test('closeStripeBilling fails (so the account is kept) if a cancel fails or Stripe is unreachable', async () => {
  const failing = fakeStripe({
    'GET subscriptions?': { json: { data: [{ id: 'sub_1', status: 'active' }] } },
    'GET subscriptions/search': { json: { data: [] } },
    'DELETE subscriptions/sub_1': { status: 500 },
    'GET checkout/sessions?': { json: { data: [] } },
  })
  assert.equal(await closeStripeBilling('u1', 'cus_1', 'sk_test_x', failing.fetch), false)
  assert.equal(await closeStripeBilling('u1', 'cus_1', 'sk_test_x', fakeStripe({ 'GET subscriptions?': { status: 500 } }).fetch), false)
})

test('closeStripeBilling: no key and no customer means nothing can be renewing; a customer without a key blocks deletion', async () => {
  delete process.env.STRIPE_SECRET_KEY
  assert.equal(await closeStripeBilling('u1', null, undefined), true)
  assert.equal(await closeStripeBilling('u1', 'cus_1', undefined), false)
})

// --- introductory offer, annual price, top-ups ---
import { introOfferFor } from './sales.ts'
import { proPriceFor, proPriceIds, proCheckoutBody } from './stripe.ts'
import { TOP_UPS, TOP_UP_MAX_CAPACITY } from './event-packages.ts'

function withEnv(vars: Record<string, string | undefined>, fn: () => void) {
  const saved: Record<string, string | undefined> = {}
  for (const k of Object.keys(vars)) { saved[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k] }
  try { fn() } finally { for (const k of Object.keys(saved)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k] } }
}
const OPEN = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x', STRIPE_PRO_PRICE_ID: 'price_m', SALES_PRO_ENABLED: 'true', STRIPE_INTRO_COUPON_ID: 'coupon_1', INTRO_PRICE_APPROVED: 'true', INTRO_PRICE_ENDS_AT: '2027-02-28T23:59:59+00:00' }

test('intro offer: open for a brand-new account before the deadline', () => {
  withEnv(OPEN, () => assert.equal(introOfferFor(null, new Date('2027-01-15T12:00:00Z'))?.couponId, 'coupon_1'))
})
test('intro offer: closed for an account that ever had a subscription, after the deadline, unapproved, without a coupon, or with Pro sales off', () => {
  const before = new Date('2027-01-15T12:00:00Z')
  withEnv(OPEN, () => assert.equal(introOfferFor('cus_1', before), null))
  withEnv(OPEN, () => assert.equal(introOfferFor(null, new Date('2027-03-01T00:00:01Z')), null))
  withEnv({ ...OPEN, INTRO_PRICE_APPROVED: undefined }, () => assert.equal(introOfferFor(null, before), null))
  withEnv({ ...OPEN, STRIPE_INTRO_COUPON_ID: undefined }, () => assert.equal(introOfferFor(null, before), null))
  withEnv({ ...OPEN, SALES_PRO_ENABLED: undefined }, () => assert.equal(introOfferFor(null, before), null))
})
test('annual Pro: price chosen by interval, both prices grant Pro, annual is absent until configured', () => {
  withEnv({ STRIPE_PRO_PRICE_ID: 'price_m', STRIPE_PRO_ANNUAL_PRICE_ID: undefined }, () => { assert.equal(proPriceFor('year'), null); assert.deepEqual(proPriceIds(), ['price_m']) })
  withEnv({ STRIPE_PRO_PRICE_ID: 'price_m', STRIPE_PRO_ANNUAL_PRICE_ID: 'price_y' }, () => { assert.equal(proPriceFor('year'), 'price_y'); assert.equal(proPriceFor('month'), 'price_m'); assert.deepEqual(proPriceIds(), ['price_m', 'price_y']) })
})
test('Pro checkout body carries the coupon only when one is given', () => {
  const base = { userId: 'u1', email: 'a@b.co', customerId: null, priceId: 'price_m', successUrl: 'https://x/ok', cancelUrl: 'https://x/no' }
  assert.equal(proCheckoutBody({ ...base, couponId: 'coupon_1' }).get('discounts[0][coupon]'), 'coupon_1')
  assert.equal(proCheckoutBody(base).get('discounts[0][coupon]'), null)
  // promotion-code box only when no automatic discount (Stripe refuses both)
  assert.equal(proCheckoutBody(base).get('allow_promotion_codes'), 'true')
  assert.equal(proCheckoutBody({ ...base, couponId: 'coupon_1' }).get('allow_promotion_codes'), null)
})
test('top-ups: sensible sizes and prices, capped total', () => {
  assert.deepEqual(TOP_UPS.map((t) => [t.key, t.places, t.pricePence]), [['t25', 25, 1500], ['t100', 100, 4500]])
  assert.equal(TOP_UP_MAX_CAPACITY, 1000)
})
