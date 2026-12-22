import { hasZodFastifySchemaValidationErrors } from '@fastify/type-provider-zod'
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import fp from 'fastify-plugin'
import { NotFoundError, ValidationError } from '../utils/appError.ts'
import { ENVIRONMENT, ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants.ts'
import { env } from '../utils/env.ts'
import type { ErrorResponse } from '../utils/schemas/index.ts'

// =============================================================================
// ERROR RESPONSE
// =============================================================================

/**
 * Send an error in the shape shared by the whole API
 */
const sendError = (
  request: FastifyRequest,
  reply: FastifyReply,
  error: Omit<ErrorResponse['error'], 'timestamp' | 'path'>
) => {
  const response: ErrorResponse = {
    success: false,
    error: { ...error, timestamp: new Date().toISOString(), path: request.url }
  }
  return reply.code(error.statusCode).send(response)
}

// =============================================================================
// ERROR HANDLER PLUGIN
// Wrapped in fastify-plugin: without it the handlers would stay inside this
// plugin's own scope and never see an error thrown by a route
// =============================================================================

export default fp(async (fastify) => {
  // Register the main error handler
  fastify.setErrorHandler((error: FastifyError, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return sendError(request, reply, {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        code: ValidationError.name,
        message: ERROR_MESSAGES.VALIDATION_FAILED,
        details: error.validation.map((issue) => ({
          field: issue.instancePath.split('/').filter(Boolean).join('.'),
          message: issue.message ?? '',
          code: issue.keyword
        }))
      })
    }

    const statusCode = error.statusCode ?? HTTP_STATUS.INTERNAL_SERVER_ERROR
    const isServerError = statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR

    // Client errors are part of the normal traffic
    request.log[isServerError ? 'error' : 'debug'](error)

    // In production, hide the details of server errors
    const hideMessage = isServerError && env.ENV === ENVIRONMENT.PRODUCTION
    return sendError(request, reply, {
      statusCode,
      code: error.code ?? error.name,
      message: hideMessage ? ERROR_MESSAGES.INTERNAL_SERVER_ERROR : error.message
    })
  })

  // Unknown routes answer like any other missing resource
  fastify.setNotFoundHandler(async () => {
    throw new NotFoundError()
  })
})
