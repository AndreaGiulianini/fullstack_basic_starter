import { ERROR_MESSAGES, HTTP_STATUS } from './constants.ts'

// =============================================================================
// CUSTOM ERROR CLASSES
// Expected failures: the error handler answers with their status and message
// =============================================================================

export class AppError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    super(message)
    this.name = new.target.name
    this.statusCode = statusCode
  }
}

export class ValidationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.VALIDATION_FAILED) {
    super(message, HTTP_STATUS.BAD_REQUEST)
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.AUTHENTICATION_REQUIRED) {
    super(message, HTTP_STATUS.UNAUTHORIZED)
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS) {
    super(message, HTTP_STATUS.FORBIDDEN)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = ERROR_MESSAGES.RESOURCE_NOT_FOUND) {
    super(message, HTTP_STATUS.NOT_FOUND)
  }
}

export class ConflictError extends AppError {
  constructor(message: string = ERROR_MESSAGES.RESOURCE_ALREADY_EXISTS) {
    super(message, HTTP_STATUS.CONFLICT)
  }
}
