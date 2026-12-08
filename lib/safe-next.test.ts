import assert from 'node:assert/strict'
import test from 'node:test'
import { safeNext } from './safe-next.ts'

test('safeNext keeps in-app paths, including a #fragment or ?query', () => {
  for (const ok of ['/app', '/app/', '/app/events', '/app/events?tab=attending', '/e/summit-2026', '/e/summit-2026#keep', '/e/summit-2026/join', '/e/x?linked=1#keep']) {
    assert.equal(safeNext(ok), ok, ok)
  }
})

test('safeNext rejects other sites and tricks, falling back to /app', () => {
  for (const bad of [
    undefined, null, '', '/', 'app', '//evil.com', '/\\evil.com', 'https://evil.com', 'http://evil.com/app',
    '/e/x@evil', '/e/x@evil.com/', '/app\\..', '/app/\\evil.com', '/app@evil.com', '/application', '/e/', '/e/UPPER',
    '%2F%2Fevil.com', '/%2F%2Fevil.com', '/app%2F%2Fevil.com', '/e/x%2F%2Fevil.com', '/app evil', '/app/ x', '/app\n//evil.com',
    '/app\t', '/app/\u0000', '/e/x# ', ' /app', '/e/' + 'a'.repeat(81), 'javascript:alert(1)', '/settings',
  ]) {
    assert.equal(safeNext(bad), '/app', JSON.stringify(bad))
  }
})
