import fp from 'fastify-plugin'

// =============================================================================
// REQUEST LOGGER PLUGIN
// One ECS line per request. Headers and query strings are left out on purpose:
// they carry session tokens, and these logs are shipped to Elasticsearch
// =============================================================================

export default fp(
  async (fastify) => {
    fastify.addHook('onResponse', async (request, reply) => {
      const path = request.url.split('?', 1)[0].replace(/(\/reset-password\/).+/, '$1[redacted]')

      request.log.info(
        {
          event: { duration: Math.round(reply.elapsedTime * 1e6) }, // nanoseconds
          http: { request: { method: request.method }, response: { status_code: reply.statusCode } },
          url: { path },
          client: { ip: request.ip },
          user: request.user ? { id: request.user.id } : undefined
        },
        `${request.method} ${path} ${reply.statusCode}`
      )
    })
  },
  { name: 'request-logger' }
)
