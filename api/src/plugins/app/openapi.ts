import swagger from '@fastify/swagger'
import { jsonSchemaTransform } from '@fastify/type-provider-zod'
import scalar from '@scalar/fastify-api-reference'
import fp from 'fastify-plugin'
import { API_DOCS } from '../../config/constants.ts'
import { env } from '../../config/env.ts'

// =============================================================================
// OPENAPI PLUGIN
// Documents the routes from their Zod schemas and shows them in /reference
// =============================================================================

export default fp(
  async (fastify) => {
    const { authCookies } = await fastify.auth.$context

    await fastify.register(swagger, {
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

    await fastify.register(scalar, {
      routePrefix: API_DOCS.REFERENCE_ROUTE,
      configuration: {
        theme: 'fastify',
        sources: [
          { title: 'API', url: `${API_DOCS.REFERENCE_ROUTE}/openapi.json` },
          { title: 'Auth', url: '/api/auth/open-api/generate-schema' }
        ]
      }
    })
  },
  { name: 'openapi', dependencies: ['auth'] }
)
