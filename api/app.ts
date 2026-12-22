import swagger from '@fastify/swagger'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider
} from '@fastify/type-provider-zod'
import scalar from '@scalar/fastify-api-reference'
import Fastify, { LogController } from 'fastify'
import errorHandlerPlugin from './middleware/errorHandler.ts'
import requestLoggerPlugin from './middleware/requestLogger.ts'
import betterAuthRoutes from './routes/betterAuthRoutes.ts'
import testRoutes from './routes/testRoutes.ts'
import userRoutes from './routes/userRoutes.ts'
import { auth } from './utils/auth.ts'
import { API_DOCS, SERVER } from './utils/constants.ts'
import db from './utils/db.ts'
import { env } from './utils/env.ts'
import logger from './utils/logger.ts'
import valkey from './utils/valkey.ts'

// Traefik is the only way in, so its X-Forwarded-* headers can be trusted
const app = Fastify({
  loggerInstance: logger,
  trustProxy: true,
  // middleware/requestLogger.ts writes one line per request instead of Fastify's two
  logController: new LogController({ disableRequestLogging: true })
}).withTypeProvider<ZodTypeProvider>()

// The Zod schemas on the routes validate, serialize and document them
app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)
app.decorateRequest('user', null)

await app.register(errorHandlerPlugin)
await app.register(requestLoggerPlugin)

const { authCookies } = await auth.$context

await app.register(swagger, {
  openapi: {
    openapi: '3.1.0',
    info: {
      title: API_DOCS.TITLE,
      description: API_DOCS.DESCRIPTION,
      version: API_DOCS.VERSION
    },
    servers: [{ url: env.BASE_URL }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer' },
        cookieAuth: { type: 'apiKey', in: 'cookie', name: authCookies.sessionToken.name }
      }
    }
  },
  transform: jsonSchemaTransform
})

await app.register(scalar, {
  routePrefix: API_DOCS.REFERENCE_ROUTE,
  configuration: {
    theme: 'fastify',
    sources: [
      { title: 'API', url: `${API_DOCS.REFERENCE_ROUTE}/openapi.json` },
      { title: 'Auth', url: '/api/auth/open-api/generate-schema' }
    ]
  }
})

await app.register(testRoutes)
await app.register(betterAuthRoutes)
await app.register(userRoutes)

// Graceful shutdown handling
app.addHook('onClose', async () => {
  await db.$client.end()
  valkey.disconnect()
})

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, async () => {
    logger.info(`${signal} received, shutting down`)
    await app.close()
    process.exit(0)
  })
}

await app.listen({ port: SERVER.PORT, host: SERVER.HOST })
