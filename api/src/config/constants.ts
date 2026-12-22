// =============================================================================
// APPLICATION CONSTANTS
// Consolidated constants for the entire application
// =============================================================================

export const ENVIRONMENT = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test'
} as const

export const DEFAULT_PORTS = {
  API: 5000,
  POSTGRES: 5432,
  VALKEY: 6379,
  ELASTICSEARCH: 9200
} as const

// Milliseconds
export const TIMEOUTS = {
  DATABASE_CONNECTION: 5000,
  IDENTITY_COUNT_DELAY: 1000
} as const

export const ELASTICSEARCH = {
  INDEX: 'api-logs',
  FLUSH_BYTES: 100_000,
  FLUSH_INTERVAL: 1000, // milliseconds
  RETRY_DELAY: 5000 // milliseconds
} as const

// =============================================================================
// API CONFIGURATION
// =============================================================================

export const API_DOCS = {
  TITLE: 'Fastify API',
  DESCRIPTION: 'API documentation for Fastify project',
  VERSION: '1.0.0',
  REFERENCE_ROUTE: '/reference'
} as const

export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const

export const ERROR_MESSAGES = {
  AUTHENTICATION_REQUIRED: 'Authentication required',
  USER_NOT_FOUND: 'User not found',
  VALIDATION_FAILED: 'Validation failed'
} as const

// =============================================================================
// SECURITY CONFIGURATION
// =============================================================================

export const SECURITY = {
  SESSION_EXPIRY: 60 * 60 * 24 * 7, // 7 days in seconds
  SESSION_UPDATE_AGE: 60 * 60 * 24, // 1 day in seconds
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 100
} as const
