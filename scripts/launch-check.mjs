// Prints what still blocks a public launch. Reads lib/legal.ts and the env of THIS shell only (so run it with the
// production values loaded, or read its output as a checklist). Never prints secret values.
// Needs Node 22.6+ (runs the .ts file directly).
import { LEGAL, legalGaps } from '../lib/legal.ts'

const problems = []
const gaps = legalGaps()
if (gaps.length) problems.push(`Legal facts still empty in lib/legal.ts: ${gaps.join(', ')}`)
if (/@scanme\.app$/.test(LEGAL.contactEmail)) problems.push(`Public contact address ${LEGAL.contactEmail} must be a mailbox you own and monitor (confirm it receives mail).`)

const env = process.env
const mustBeSet = ['NEXT_PUBLIC_APP_URL', 'BETTER_AUTH_URL', 'AUTH_DATABASE_URL', 'APP_DATABASE_URL', 'VISITOR_DATABASE_URL', 'BETTER_AUTH_SECRET', 'SESSION_SECRET', 'RESEND_API_KEY', 'EMAIL_FROM']
const missing = mustBeSet.filter((n) => !env[n])
if (missing.length) problems.push(`Not set in this shell (check Netlify): ${missing.join(', ')}`)
if (env.NEXT_PUBLIC_APP_URL && !env.NEXT_PUBLIC_APP_URL.startsWith('https://')) problems.push('NEXT_PUBLIC_APP_URL must be the https:// address of the live site.')
if (env.DATABASE_OWNER_URL) problems.push('DATABASE_OWNER_URL is set: it must never be set on the live site.')
if (env.EMAIL_MODE === 'capture') problems.push('EMAIL_MODE=capture writes mail to a file instead of sending it: remove it on the live site.')
for (const flag of ['SALES_PRO_ENABLED', 'SALES_EVENTS_ENABLED']) if (env[flag] === 'true') problems.push(`${flag} is "true": new paid sales are OPEN. Only intended once the paid gates in docs/legal/REVIEW_NOTES.md are closed.`)

if (problems.length) {
  console.log('NOT READY TO LAUNCH:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('Launch check passed.')
