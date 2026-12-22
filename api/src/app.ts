import { join } from 'node:path'
import autoload from '@fastify/autoload'
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod'
import fp from 'fastify-plugin'

// =============================================================================
// APPLICATION
// A plugin itself, so that server.ts and the tests build it in the same way
// =============================================================================

export default fp(async (fastify) => {
  // The Zod schemas on the routes validate, serialize and document them
  fastify.setValidatorCompiler(validatorCompiler)
  fastify.setSerializerCompiler(serializerCompiler)

  // Plugins from npm and connections: the ones of the application depend on them
  await fastify.register(autoload, { dir: join(import.meta.dirname, 'plugins/external') })
  await fastify.register(autoload, { dir: join(import.meta.dirname, 'plugins/app') })

  // The folders are the paths: routes/api/users/index.ts answers under /api/users
  await fastify.register(autoload, { dir: join(import.meta.dirname, 'routes') })
})
