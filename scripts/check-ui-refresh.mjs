/** Render checks against the isolated test environment. Never run against .env.local. */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'

if (process.env.SCANME_ENV !== 'test') throw new Error('Run through scripts/with-test-env.mjs using the isolated test environment.')
const origin = process.env.NEXT_PUBLIC_APP_URL
if (origin !== 'http://localhost:3211') throw new Error('Set SCANME_TEST_PORT=3211 before running the test-environment wrapper.')
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', 'localhost', '--port', '3211'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
let startup = ''
let serverErrors = ''
child.stdout.on('data', chunk => { startup = (startup + chunk).slice(-4000) })
child.stderr.on('data', chunk => { serverErrors = (serverErrors + chunk).slice(-24000) })
const get = (path, cookie) => fetch(origin + path, { headers: cookie ? { cookie } : {}, redirect: 'manual', signal: AbortSignal.timeout(25000) })

try {
  const deadline = Date.now() + 30000
  while (!startup.includes('Ready') && Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error('The temporary review server could not start.')
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  assert.ok(startup.includes('Ready'), 'Review server is ready')
  const publicResponse = await get('/')
  assert.equal(publicResponse.status, 200)
  const home = await publicResponse.text()
  assert.ok(home.includes('marketing-hero') && home.includes('hero-coral'), 'Public page uses the prototype layout')
  const cssPaths = [...new Set([...home.matchAll(/href="([^" ]+\.css[^" ]*)"/g)].map(match => match[1]))]
  const styles = (await Promise.all(cssPaths.map(async path => (await get(path.replaceAll('&amp;', '&'))).text()))).join('\n')
  assert.ok(styles.includes('--coral') && styles.includes('inbox-frame') && styles.includes('prefers-reduced-motion'), 'Production styles contain the palette, inbox and motion rules')

  // The password and cookie stay in memory and are never included in tool output or reports.
  const password = readFileSync('.test-accounts.txt', 'utf8').trim().split(/\r?\n/)[1]
  assert.ok(password, 'Synthetic account password is present')
  const login = await fetch(origin + '/api/auth/sign-in/email', { method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify({ email: 'organiser@demo.scanme.test', password }), signal: AbortSignal.timeout(25000) })
  if (login.status !== 200) {
    const result = await login.json().catch(() => ({}))
    const code = typeof result.code === 'string' && /^[A-Z_]+$/.test(result.code) ? result.code : 'UNKNOWN'
    const indicators = ['ENOTFOUND', 'EACCES', 'ECONNREFUSED', 'ECONNRESET', 'fetch failed', 'timeout', 'permission denied', 'does not exist', 'password authentication failed'].filter(term => serverErrors.toLowerCase().includes(term.toLowerCase()))
    console.log(JSON.stringify({ publicPage: 'passed', productionStyles: 'passed', syntheticLoginStatus: login.status, code, indicators }))
  }
  assert.equal(login.status, 200, 'Synthetic organiser signs in')
  const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
  assert.ok(cookie, 'Synthetic sign-in creates a session')
  const routes = [
    ['/app', 'inbox-frame'], ['/app?view=analytics', 'insights-chart'],
    ['/app/modes?m=creator', 'mode-preview-card'], ['/app/profile', 'profile-details-form'],
    ['/app/events', 'event-list-toolbar'], ['/app/shop', 'shop-banner'], ['/app/settings', 'workspace-main'],
  ]
  const results = await Promise.allSettled(routes.map(async ([path, marker]) => {
    const response = await get(path, cookie)
    assert.equal(response.status, 200, path + ' renders')
    const html = await response.text()
    assert.ok(html.includes(marker), path + ' contains its updated interface')
    return path
  }))
  const failed = results.map((result, index) => result.status === 'rejected' ? routes[index][0] : null).filter(Boolean)
  assert.equal(failed.length, 0, 'Rendered routes failed: ' + failed.join(', '))
  const prototype = await get('/prototype')
  assert.equal(prototype.status, 200)
  assert.ok((await prototype.text()).includes('Colour &amp; motion prototype'), 'Original animated prototype remains available')
  console.log('PASS: production public page, CSS assets, synthetic sign-in, seven signed-in screens, and the animated prototype. HTTP/render checks only; browser layout and motion are not verified.')
} finally {
  child.kill()
  await new Promise(resolve => { if (child.exitCode !== null) resolve(); else { child.once('exit', resolve); setTimeout(resolve, 3000) } })
}
