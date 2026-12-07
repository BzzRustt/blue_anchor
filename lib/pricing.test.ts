import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EVENT_PACKAGES, PRO, introEligible, introWindow } from './pricing.ts'
import { legalGaps } from './legal.ts'

test('proposed release prices', () => {
  assert.equal(PRO.monthlyPence, 900)
  assert.equal(PRO.introFirstInvoicePence, 450)
  assert.deepEqual(EVENT_PACKAGES.map((p) => [p.capacity, p.pricePence]), [[50, 2900], [200, 9900], [500, 24900]])
})

test('intro offer is closed unless approved and given an exact deadline with a UK offset', () => {
  assert.equal(introWindow({}), null)
  assert.equal(introWindow({ INTRO_PRICE_ENDS_AT: '2026-12-31T23:59:59+00:00' }), null)
  assert.equal(introWindow({ INTRO_PRICE_APPROVED: 'true', INTRO_PRICE_ENDS_AT: '2026-12-31T23:59:59' }), null)
  assert.ok(introWindow({ INTRO_PRICE_APPROVED: 'true', INTRO_PRICE_ENDS_AT: '2026-12-31T23:59:59+00:00' }))
})

test('intro eligibility: before deadline and never redeemed only', () => {
  const window = { endsAt: new Date('2026-12-31T23:59:59Z') }
  assert.equal(introEligible({ now: new Date('2026-12-01T00:00:00Z'), redeemedAt: null, window }), true)
  assert.equal(introEligible({ now: new Date('2027-01-01T00:00:00Z'), redeemedAt: null, window }), false)
  assert.equal(introEligible({ now: new Date('2026-12-01T00:00:00Z'), redeemedAt: new Date(), window }), false)
  assert.equal(introEligible({ now: new Date('2026-12-01T00:00:00Z'), redeemedAt: null, window: null }), false)
})

test('legal gate stays closed while operator facts are empty, opens only when all are set', () => {
  assert.ok(legalGaps({}).includes('operator'))
  const all = { operator: 'x', icoNumber: 'x', privacyEmail: 'x', safetyEmail: 'x', cancellationEmail: 'x', effectiveDate: 'x', termsVersion: 'x' }
  assert.deepEqual(legalGaps(all), [])
  assert.deepEqual(legalGaps({ ...all, termsVersion: ' ' }), ['termsVersion'])
})
