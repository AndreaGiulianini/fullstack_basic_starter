import { fromNodeHeaders } from 'better-auth/node'
import type { FastifyRequest } from 'fastify'
import { AuthenticationError } from '../utils/appError.ts'
import { auth } from '../utils/auth.ts'

// =============================================================================
// AUTHENTICATION MIDDLEWARE
// =============================================================================

type AuthenticatedUser = typeof auth.$Infer.Session.user

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthenticatedUser | null
  }
}

/**
 * preHandler for protected routes: attaches the user to the request or answers 401
 */
export const betterAuthMiddleware = async (request: FastifyRequest) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) })

  if (!session) {
    // Log failed authentication attempt
    request.log.warn({ event: { category: ['authentication'], outcome: 'failure' } }, 'No valid session')
    throw new AuthenticationError()
  }

  // Attach user to request
  request.user = session.user
}
