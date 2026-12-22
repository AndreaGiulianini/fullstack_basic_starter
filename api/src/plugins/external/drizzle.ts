import { drizzle } from 'drizzle-orm/node-postgres'
import fp from 'fastify-plugin'
import { TIMEOUTS } from '../../config/constants.ts'
import { env } from '../../config/env.ts'

// =============================================================================
// DATABASE PLUGIN
// Decorates the application with `db`, the Drizzle instance
// =============================================================================

const createDatabase = () =>
  drizzle({
    connection: {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASS,
      database: env.DB_NAME,
      connectionTimeoutMillis: TIMEOUTS.DATABASE_CONNECTION
    }
  })

declare module 'fastify' {
  interface FastifyInstance {
    db: ReturnType<typeof createDatabase>
  }
}

export default fp(
  async (fastify) => {
    const db = createDatabase()

    // Without a listener, a connection closed by the server while idle stops the whole process
    db.$client.on('error', (error) => fastify.log.error(error, 'PostgreSQL connection error'))

    fastify.decorate('db', db)
    fastify.addHook('onClose', () => db.$client.end())
  },
  { name: 'drizzle' }
)
