import { setTimeout as sleep } from 'node:timers/promises'
import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { CACHE_KEYS, SUCCESS_MESSAGES, TIMEOUTS } from '../utils/constants.ts'
import {
  healthcheckResponseSchema,
  identityCountBodySchema,
  identityCountResponseSchema
} from '../utils/schemas/index.ts'
import valkey from '../utils/valkey.ts'

// =============================================================================
// TEST ROUTES
// Zod schemas are the single source of truth for both validation and docs
// =============================================================================

const testRoutes: FastifyPluginAsyncZod = async (fastify) => {
  // GET /api/healthcheck/ping - Basic health check with cache test
  fastify.get('/api/healthcheck/ping', {
    schema: {
      description: 'Test Fastify server and cache connectivity',
      tags: ['Test'],
      response: {
        200: healthcheckResponseSchema
      }
    },
    handler: async () => {
      const data = await valkey.get(CACHE_KEYS.TEST_KEY)
      if (!data) {
        await valkey.set(CACHE_KEYS.TEST_KEY, CACHE_KEYS.TEST_VALUE)
      }

      return { success: true as const, message: SUCCESS_MESSAGES.PONG }
    }
  })

  // POST /api/identity-count - Test client state with delay simulation
  fastify.post('/api/identity-count', {
    schema: {
      description: 'Test client state management with simulated delay',
      tags: ['Test'],
      body: identityCountBodySchema,
      response: {
        200: identityCountResponseSchema
      }
    },
    handler: async (request) => {
      // Simulate processing delay
      await sleep(TIMEOUTS.IDENTITY_COUNT_DELAY)

      return { success: true as const, amount: request.body.amount }
    }
  })
}

export default testRoutes
