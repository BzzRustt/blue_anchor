import { betterAuth } from 'better-auth/minimal'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { authDb, schema } from '@/lib/db'
import { emailOTP } from 'better-auth/plugins'
import { APIError } from 'better-auth/api'
import { eq } from 'drizzle-orm'
import { closeStripeBilling } from '@/lib/stripe'
import { emailConfigured, resetPasswordEmail, signInCodeEmail, sendEmail } from '@/lib/email'

export const BILLING_NOT_CLOSED = 'billing_not_closed'

/** Cancels the account's subscriptions and open Checkouts in Stripe. Safe to repeat. */
export async function billingClosedFor(userId: string): Promise<boolean> {
  const [row] = await authDb.select({ customer: schema.users.stripeCustomerId }).from(schema.users).where(eq(schema.users.id, userId)).limit(1)
  return closeStripeBilling(userId, row?.customer ?? null)
}

const secret = process.env.BETTER_AUTH_SECRET ?? process.env.SESSION_SECRET

if (!secret || secret.length < 32) {
  throw new Error('BETTER_AUTH_SECRET or SESSION_SECRET must be at least 32 characters.')
}

const google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }
  : null

/** Which sign-in methods are switched on. Passwords always; the others once their settings exist. */
export const signInMethods = () => ({ emailCode: emailConfigured(), google: !!google })

export const auth = betterAuth({
  appName: 'ScanMe',
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
  secret,
  database: drizzleAdapter(authDb, {
    provider: 'pg',
    schema: {
      ...schema,
      user: schema.users,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  user: {
    modelName: 'users',
    // Profile > Delete my account. Needs a recent sign-in (Better Auth's fresh-session rule).
    // Runs for the app's own action AND for a direct call to /api/auth/delete-user. If Stripe cannot confirm that billing has stopped, the account is kept so the customer can retry.
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        if (!(await billingClosedFor(user.id))) throw new APIError('SERVICE_UNAVAILABLE', { message: BILLING_NOT_CLOSED })
      },
    },
    additionalFields: {
      plan: { type: 'string', required: false, input: false },
      handle: { type: 'string', required: false },
      bio: { type: 'string', required: false },
      role: { type: 'string', required: false },
      company: { type: 'string', required: false },
      instagram: { type: 'string', required: false },
      linkedin: { type: 'string', required: false },
      website: { type: 'string', required: false },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    resetPasswordTokenExpiresIn: 3600,
    /**
     * Failures are swallowed on purpose.
     *
     * /request-password-reset answers "if this email exists, check your inbox" for both a
     * real and an unknown address, which is what keeps it from confirming who has an
     * account. If a transport error escaped here the endpoint would return 200 for an
     * unknown address and 500 for a real one, turning the send into an account-existence
     * oracle. So this logs and returns; the caller is told the same thing either way.
     */
    sendResetPassword: async ({ user, url }) => {
      try {
        const result = await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, url) })
        if (result !== 'sent') {
          console.warn(`[auth] password reset email for user ${user.id} was ${result}`)
        }
      } catch (error) {
        console.error(`[auth] password reset email failed for user ${user.id}:`, error)
      }
    },
  },
  // Google verifies the email address, so a Google sign-in joins the existing account with that email.
  socialProviders: google ? { google } : {},
  account: { accountLinking: { enabled: true, trustedProviders: ['google'] } },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      allowedAttempts: 5,
      // Same reasoning as sendResetPassword: never let delivery errors reveal whether an account exists.
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== 'sign-in' || !emailConfigured()) return
        try {
          await sendEmail({ to: email, ...signInCodeEmail(otp) })
        } catch (error) {
          console.error('[auth] sign-in code email failed:', error)
        }
      },
    }),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 14,
    updateAge: 60 * 60 * 24,
    // A signed copy of the session in a cookie for 5 minutes, so most page loads skip the two
    // session lookups. Trade-off: a session revoked elsewhere stays usable here for up to 5 minutes.
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  advanced: {
    database: {
      joins: false,
    },
  },
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'],
})

export type OwnerSession = typeof auth.$Infer.Session
