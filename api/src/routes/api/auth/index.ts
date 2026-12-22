import { fromNodeHeaders } from 'better-auth/node'
import type { FastifyPluginAsync } from 'fastify'

// =============================================================================
// BETTER AUTH ROUTES
// Better Auth owns everything under /api/auth: it validates the requests and
// documents its endpoints itself (see the Auth tab in /reference)
// =============================================================================

const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.route({
    method: ['GET', 'POST'],
    url: '/*',
    schema: { hide: true },
    handler: async (request, reply) => {
      // Convert Fastify request to standard Request object
      const url = new URL(request.url, `${request.protocol}://${request.host}`)
      const webRequest = new Request(url, {
        method: request.method,
        headers: fromNodeHeaders(request.headers),
        ...(request.body ? { body: JSON.stringify(request.body) } : {})
      })

      // Get response from Better Auth
      const response = await fastify.auth.handler(webRequest)

      // Set status and headers
      reply.code(response.status)
      response.headers.forEach((value, key) => {
        reply.header(key, value)
      })

      return reply.send(response.body ? await response.text() : null)
    }
  })
}

export default authRoutes
