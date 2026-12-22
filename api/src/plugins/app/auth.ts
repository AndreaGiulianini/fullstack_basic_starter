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
import { account, type User, user } from '../../db/schema.ts'
import { profileSchema } from '../../schemas/users.ts'

// =============================================================================
// BETTER AUTH CONFIGURATION
// =============================================================================

/**
 * Better Auth checks the email and the password of its users, but accepts any name and image
 */
const checkProfile = async ({ name, image }: { name?: string; image?: string | null }) => {
  const result = profileSchema.safeParse({ name, image })
  if (!result.success) {
    throw new APIError('BAD_REQUEST', { code: 'VALIDATION_ERROR', message: result.error.issues[0].message })
  }
  return { data: result.data }
}

const createAuth = ({ db, valkey, log }: FastifyInstance) => {
  /**
   * No mail provider in the starter: replace this with a real one. The links
   * are credentials, so they are only logged in development
   */
  const sendLink = async ({ id, email }: Pick<User, 'id' | 'email'>, subject: string, link: string) => {
    if (env.ENV === ENVIRONMENT.DEVELOPMENT) {
      log.info({ to: email, link }, subject)
    } else {
      log.warn({ userId: id }, `${subject}: not sent, because no mail provider is configured`)
    }
  }

  return betterAuth({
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
      sendResetPassword: ({ user, url }) => sendLink(user, 'Password reset link', url)
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: ({ user, url }) => sendLink(user, 'Email confirmation link', url)
    },
    databaseHooks: {
      user: { create: { before: checkProfile }, update: { before: checkProfile } }
    },
    session: {
      expiresIn: SECURITY.SESSION_EXPIRY,
      updateAge: SECURITY.SESSION_UPDATE_AGE,
      // Only POST /api/auth/get-session extends a session, and Better Auth's client sends it from the
      // browser. Any other request may come from the server of the frontend, which would lose the new cookie
      deferSessionRefresh: true
    },
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BASE_URL,
    advanced: {
      useSecureCookies: env.ENV === ENVIRONMENT.PRODUCTION,
      // No answer waits for its email: the time it takes would tell which addresses have an account
      backgroundTasks: { handler: () => {} }
    },
    logger: {
      // Better Auth may pass an error after the message, or in its place
      log: (level, message, ...args) =>
        log[level]({ err: [message, ...args].find((arg) => arg instanceof Error) }, String(message))
    }
  })
}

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
        // Not a warning: it happens at every page that a guest opens
        request.log.debug({ event: { category: ['authentication'], outcome: 'failure' } }, 'No valid session')
        throw fastify.httpErrors.unauthorized(ERROR_MESSAGES.AUTHENTICATION_REQUIRED)
      }

      // Attach user to request
      request.user = session.user
    })
  },
  { name: 'auth', dependencies: ['drizzle', 'valkey', '@fastify/sensible'] }
)
