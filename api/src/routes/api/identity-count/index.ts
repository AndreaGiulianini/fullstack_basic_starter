import { setTimeout as sleep } from 'node:timers/promises'
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { TIMEOUTS } from '../../../config/constants.ts'
import { errorSchema } from '../../../schemas/errors.ts'
import { identityCountSchema } from '../../../schemas/identity-count.ts'

// =============================================================================
// IDENTITY COUNT ROUTES
// =============================================================================

const identityCountRoutes: FastifyPluginAsyncZod = async (fastify) => {
  // POST /api/identity-count - Send back the amount, for the asynchronous counter of the home page
  fastify.post('', {
    schema: {
      description: 'Send back the amount after a simulated delay',
      tags: ['Counter'],
      body: identityCountSchema,
      response: {
        200: identityCountSchema,
        400: errorSchema
      }
    },
    handler: async (request) => {
      // Simulate processing delay
      await sleep(TIMEOUTS.IDENTITY_COUNT_DELAY)

      return { amount: request.body.amount }
    }
  })
}

export default identityCountRoutes
