import { eq } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import fp from 'fastify-plugin'
import { type User, user } from '../../db/schema.ts'

// =============================================================================
// USERS REPOSITORY PLUGIN
// Decorates the application with `usersRepository`: the queries stay here, and
// the routes only call them
// =============================================================================

const createUsersRepository = ({ db }: FastifyInstance) => ({
  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | undefined> {
    const [foundUser] = await db.select().from(user).where(eq(user.id, id)).limit(1)
    return foundUser
  }
})

declare module 'fastify' {
  interface FastifyInstance {
    usersRepository: ReturnType<typeof createUsersRepository>
  }
}

export default fp(
  async (fastify) => {
    fastify.decorate('usersRepository', createUsersRepository(fastify))
  },
  { name: 'users-repository', dependencies: ['drizzle'] }
)
