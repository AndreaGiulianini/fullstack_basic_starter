import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError } from 'better-auth/api'
import { bearer, openAPI } from 'better-auth/plugins'
import { ENVIRONMENT, SECURITY } from './constants.ts'
import db from './db.ts'
import { env } from './env.ts'
import logger from './logger.ts'
import { account, session, user, verification } from './schemas/database.ts'
import { nameSchema } from './schemas/validation.ts'

// =============================================================================
// BETTER AUTH CONFIGURATION
// =============================================================================

/**
 * Better Auth checks the email and the password of its users, but accepts any name
 */
const checkName = async ({ name }: { name?: string }) => {
  if (name === undefined) {
    return
  }

  const result = nameSchema.safeParse(name)
  if (!result.success) {
    throw new APIError('BAD_REQUEST', { message: result.error.issues[0].message })
  }
  return { data: { name: result.data } }
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user, session, account, verification },
    transaction: true
  }),
  plugins: [
    bearer(),
    // Serves the auth endpoints' schema, which /reference shows next to the API's own
    openAPI({ disableDefaultReference: true })
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: SECURITY.PASSWORD_MIN_LENGTH,
    maxPasswordLength: SECURITY.PASSWORD_MAX_LENGTH,
    revokeSessionsOnPasswordReset: true,
    // No mail provider in the starter: replace this with a real one. The link
    // is a credential, so it is only logged in development
    sendResetPassword: async ({ user, url }) => {
      if (env.ENV === ENVIRONMENT.DEVELOPMENT) {
        logger.info({ resetLink: url }, 'Password reset link')
      } else {
        logger.warn({ userId: user.id }, 'Password reset requested, but no mail provider is configured')
      }
    }
  },
  databaseHooks: {
    user: { create: { before: checkName }, update: { before: checkName } }
  },
  session: {
    expiresIn: SECURITY.SESSION_EXPIRY,
    updateAge: SECURITY.SESSION_UPDATE_AGE
  },
  secret: env.JWT_SECRET,
  baseURL: env.BASE_URL,
  advanced: {
    useSecureCookies: env.ENV === ENVIRONMENT.PRODUCTION
  },
  logger: {
    // Better Auth may pass an error after the message, or in its place
    log: (level, message, ...args) =>
      logger[level]({ err: [message, ...args].find((arg) => arg instanceof Error) }, String(message))
  }
})
