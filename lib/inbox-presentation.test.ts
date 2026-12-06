import test from 'node:test'
import assert from 'node:assert/strict'
import { responsePresentation } from './inbox-presentation.ts'
import type { InboxItem } from './inbox.ts'

const item = (patch: Partial<InboxItem> = {}): InboxItem => ({ id: 'response', answers: [], readAt: null, archived: false, flagged: false, blocked: false, submittedAt: '2026-11-30T12:00:00Z', campaignName: 'My Mode', mode: 'basic', visitor: '3F2', fromSame: 1, nth: 1, ...patch })

test('a networking introduction shows its submitted name and message separately', () => {
  assert.deepEqual(responsePresentation(item({ mode: 'networking', answers: [['Name', '  Alex Chen  '], ['Introduction', 'Let us collaborate.']] })), { sender: 'Alex Chen', excerpt: 'Let us collaborate.', anonymous: false })
})
test('an incognito response never promotes a written answer to the sender identity', () => {
  const result = responsePresentation(item({ mode: 'incognito', answers: [['Feedback', 'A thoughtful event.'], ['Message', 'See you next time.']] }))
  assert.equal(result.sender, 'Anonymous visitor')
  assert.equal(result.anonymous, true)
})
test('a nameless or deleted Mode retains its stable visitor label', () => {
  assert.equal(responsePresentation(item({ mode: null })).sender, 'Visitor 3F2')
  assert.equal(responsePresentation(item()).excerpt, 'No written answer')
})
test('blank answers do not hide a later written introduction', () => {
  const result = responsePresentation(item({ mode: 'networking', answers: [['Name', '  '], ['Introduction', 'Hello from the studio.']] }))
  assert.equal(result.sender, 'Visitor 3F2')
  assert.equal(result.excerpt, 'Hello from the studio.')
})
