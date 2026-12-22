import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { betterAuthMiddleware } from '../middleware/betterAuth.ts'
import { createUser, findUserById } from '../services/index.ts'
import { NotFoundError } from '../utils/appError.ts'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants.ts'
import {
  createUserBodySchema,
  createUserResponseSchema,
  errorResponseSchema,
  getUserResponseSchema,
  type SafeUser,
  type User,
  userParamsSchema
} from '../utils/schemas/index.ts'

// =============================================================================
// USER ROUTES
// Zod schemas are the single source of truth for both validation and docs
// =============================================================================

/**
 * Create safe user object without sensitive data
 */
const toSafeUser = (user: User): SafeUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  image: user.image,
  createdAt: user.createdAt.toISOString()
})

const userRoutes: FastifyPluginAsyncZod = async (fastify) => {
  // GET /api/users/:id - Get user by ID
  fastify.get('/api/users/:id', {
    schema: {
      description: 'Get a user by ID',
      tags: ['User'],
      params: userParamsSchema,
      response: {
        200: getUserResponseSchema,
        401: errorResponseSchema,
        404: errorResponseSchema
      },
      security: [{ bearerAuth: [] }, { cookieAuth: [] }]
    },
    preHandler: [betterAuthMiddleware],
    handler: async (request) => {
      const user = await findUserById(request.params.id)
      if (!user) {
        throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND)
      }

      return { success: true as const, data: toSafeUser(user) }
    }
  })

  // POST /api/users - Create new user
  fastify.post('/api/users', {
    schema: {
      description: 'Create a new user',
      tags: ['User'],
      body: createUserBodySchema,
      response: {
        200: createUserResponseSchema,
        400: errorResponseSchema,
        409: errorResponseSchema
      }
    },
    handler: async (request) => {
      const user = await createUser(request.body)

      return { success: true as const, data: toSafeUser(user), message: SUCCESS_MESSAGES.USER_CREATED }
    }
  })
}

export default userRoutes
