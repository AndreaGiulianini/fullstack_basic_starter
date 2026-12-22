import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { ERROR_MESSAGES } from '../../../config/constants.ts'
import { errorSchema } from '../../../schemas/errors.ts'
import { userSchema } from '../../../schemas/users.ts'

// =============================================================================
// USER ROUTES
// Better Auth has the routes that create and change the users (see ../auth)
// =============================================================================

const userRoutes: FastifyPluginAsyncZod = async (fastify) => {
  // GET /api/users/me - Get the authenticated user
  fastify.get('/me', {
    schema: {
      description: 'Get the authenticated user',
      tags: ['Users'],
      response: {
        200: userSchema,
        401: errorSchema
      },
      security: [{ cookieAuth: [] }, { bearerAuth: [] }]
    },
    onRequest: [fastify.authenticate],
    handler: async (request) => {
      const user = await fastify.usersRepository.findById(request.user.id)

      if (!user) {
        // The session of a deleted user lasts until it expires
        throw fastify.httpErrors.unauthorized(ERROR_MESSAGES.AUTHENTICATION_REQUIRED)
      }

      return user
    }
  })
}

export default userRoutes
