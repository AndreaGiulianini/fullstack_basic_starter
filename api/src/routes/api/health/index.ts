import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { HTTP_STATUS } from '../../../config/constants.ts'
import { errorSchema } from '../../../schemas/errors.ts'
import { healthSchema } from '../../../schemas/health.ts'

// =============================================================================
// HEALTH ROUTES
// =============================================================================

const healthRoutes: FastifyPluginAsyncZod = async (fastify) => {
  // GET /api/health - Check the services the API depends on
  fastify.get('', {
    schema: {
      description: 'Check that the API reaches the database and Valkey',
      tags: ['Health'],
      response: {
        200: healthSchema,
        503: errorSchema
      }
    },
    handler: async () => {
      try {
        await Promise.all([fastify.db.execute('select 1'), fastify.valkey.ping()])
      } catch (error) {
        throw fastify.httpErrors.createError(HTTP_STATUS.SERVICE_UNAVAILABLE, error as Error)
      }

      return { status: 'ok' as const }
    }
  })
}

export default healthRoutes
