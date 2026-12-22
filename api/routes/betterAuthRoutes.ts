import { fromNodeHeaders } from 'better-auth/node'
import type { FastifyInstance } from 'fastify'
import { auth } from '../utils/auth.ts'

// =============================================================================
// BETTER AUTH ROUTES
// Better Auth owns everything under /api/auth: it validates the requests and
// documents its endpoints itself (see the Auth tab in /reference)
// =============================================================================

export default async function betterAuthRoutes(fastify: FastifyInstance) {
  fastify.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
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
      const response = await auth.handler(webRequest)

      // Set status and headers
      reply.code(response.status)
      response.headers.forEach((value, key) => {
        reply.header(key, value)
      })

      return reply.send(response.body ? await response.text() : null)
    }
  })
}
