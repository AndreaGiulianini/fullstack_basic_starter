import { redisStorage } from '@better-auth/redis-storage'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError } from 'better-auth/api'
import { fromNodeHeaders } from 'better-auth/node'
import { bearer, openAPI } from 'better-auth/plugins'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import { ENVIRONMENT, ERROR_MESSAGES, SECURITY } from '../../config/constants.ts'
import { env } from '../../config/env.ts'
import { account, user } from '../../db/schema.ts'
import { nameSchema } from '../../schemas/users.ts'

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

const createAuth = ({ db, valkey, log }: FastifyInstance) =>
  betterAuth({
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user, account },
      transaction: true
    }),
    // Sessions, password reset tokens and rate limits: short-lived data, read at every request
    secondaryStorage: redisStorage({ client: valkey }),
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
          log.info({ resetLink: url }, 'Password reset link')
        } else {
          log.warn({ userId: user.id }, 'Password reset requested, but no mail provider is configured')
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
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BASE_URL,
    advanced: {
      useSecureCookies: env.ENV === ENVIRONMENT.PRODUCTION
    },
    logger: {
      // Better Auth may pass an error after the message, or in its place
      log: (level, message, ...args) =>
        log[level]({ err: [message, ...args].find((arg) => arg instanceof Error) }, String(message))
    }
  })

// =============================================================================
// AUTHENTICATION PLUGIN
// Decorates the application with `auth`, the Better Auth instance, and with
// `authenticate`, the hook of the protected routes
// =============================================================================

type Auth = ReturnType<typeof createAuth>
type AuthenticatedUser = Auth['$Infer']['Session']['user']

declare module 'fastify' {
  interface FastifyInstance {
    auth: Auth
    authenticate: (request: FastifyRequest) => Promise<void>
  }

  interface FastifyRequest {
    // Only set on the routes that use `authenticate`
    user: AuthenticatedUser
  }
}

export default fp(
  async (fastify) => {
    const auth = createAuth(fastify)

    fastify.decorate('auth', auth)
    fastify.decorateRequest('user')

    /**
     * onRequest hook for protected routes: attaches the user to the request or answers 401
     */
    fastify.decorate('authenticate', async (request: FastifyRequest) => {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) })

      if (!session) {
        // Log failed authentication attempt
        request.log.warn({ event: { category: ['authentication'], outcome: 'failure' } }, 'No valid session')
        throw fastify.httpErrors.unauthorized(ERROR_MESSAGES.AUTHENTICATION_REQUIRED)
      }

      // Attach user to request
      request.user = session.user
    })
  },
  { name: 'auth', dependencies: ['drizzle', 'valkey', '@fastify/sensible'] }
)
