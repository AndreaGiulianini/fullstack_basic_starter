import { hasZodFastifySchemaValidationErrors } from '@fastify/type-provider-zod'
import type { FastifyError } from 'fastify'
import fp from 'fastify-plugin'
import { ERROR_MESSAGES, HTTP_STATUS } from '../../config/constants.ts'

// =============================================================================
// ERROR HANDLER PLUGIN
// Every error has the shape of Fastify's own ones: { statusCode, error, message }
// =============================================================================

export default fp(
  async (fastify) => {
    fastify.setErrorHandler<FastifyError>((error, request, reply) => {
      // Tell which fields are wrong
      if (hasZodFastifySchemaValidationErrors(error)) {
        return reply.code(HTTP_STATUS.BAD_REQUEST).send({
          statusCode: HTTP_STATUS.BAD_REQUEST,
          code: error.code,
          error: 'Bad Request',
          message: ERROR_MESSAGES.VALIDATION_FAILED,
          details: error.validation.map((issue) => ({
            field: issue.instancePath.split('/').filter(Boolean).join('.'),
            message: issue.message ?? ''
          }))
        })
      }

      // Client errors are part of the normal traffic
      const statusCode = error.statusCode ?? HTTP_STATUS.INTERNAL_SERVER_ERROR
      if (statusCode < HTTP_STATUS.INTERNAL_SERVER_ERROR) {
        request.log.debug(error)
        return reply.send(error)
      }

      // The details of a server error only go to the logs
      request.log.error(error)
      return reply.send(fastify.httpErrors.createError(statusCode))
    })

    // Unknown routes answer like any other missing resource
    fastify.setNotFoundHandler((_request, reply) => reply.notFound())
  },
  { name: 'error-handler', dependencies: ['@fastify/sensible'] }
)
