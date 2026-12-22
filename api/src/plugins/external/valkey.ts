import fp from 'fastify-plugin'
import { Valkey } from 'iovalkey'
import { env } from '../../config/env.ts'

// =============================================================================
// VALKEY PLUGIN
// Decorates the application with `valkey`, the client of the in-memory store
// =============================================================================

declare module 'fastify' {
  interface FastifyInstance {
    valkey: Valkey
  }
}

export default fp(
  async (fastify) => {
    const valkey = new Valkey({
      host: env.VALKEY_HOST,
      port: env.VALKEY_PORT,
      password: env.VALKEY_PASS,
      // With Valkey down, fail at once: the default of 20 retries holds a request for over 30 seconds
      maxRetriesPerRequest: 1
    })

    valkey.on('error', (error) => fastify.log.error(error, 'Valkey connection error'))

    fastify.decorate('valkey', valkey)
    fastify.addHook('onClose', async () => valkey.disconnect())
  },
  { name: 'valkey' }
)
