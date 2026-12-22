import closeWithGrace from 'close-with-grace'
import Fastify, { LogController } from 'fastify'
import app from './app.ts'
import { env } from './config/env.ts'
import { flushLogs, logger } from './config/logger.ts'

// Traefik is the only way in, so its X-Forwarded-* headers can be trusted
const fastify = Fastify({
  loggerInstance: logger,
  trustProxy: true,
  // plugins/app/request-logger.ts writes one line per request instead of Fastify's two
  logController: new LogController({ disableRequestLogging: true })
})

await fastify.register(app)

// Graceful shutdown handling
closeWithGrace(async ({ signal, err }) => {
  if (err) {
    logger.error(err, 'Unexpected error, shutting down')
  } else {
    logger.info(`${signal} received, shutting down`)
  }
  await fastify.close()
  await flushLogs()
})

// Every interface, or Traefik cannot reach the container
await fastify.listen({ port: env.PORT, host: '0.0.0.0' })
