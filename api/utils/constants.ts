// =============================================================================
// APPLICATION CONSTANTS
// Consolidated constants for the entire application
// =============================================================================

// =============================================================================
// SERVER CONFIGURATION
// =============================================================================

export const SERVER = {
  PORT: 5000,
  HOST: '0.0.0.0'
} as const

// HTTP Status Codes
export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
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

// =============================================================================
// SECURITY CONFIGURATION
// =============================================================================

export const SECURITY = {
  SESSION_EXPIRY: 60 * 60 * 24 * 7, // 7 days in seconds
  SESSION_UPDATE_AGE: 60 * 60 * 24, // 1 day in seconds
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 100
} as const

// Cache keys for Redis/Valkey
export const CACHE_KEYS = {
  TEST_KEY: 'test',
  TEST_VALUE: 'ping'
} as const

// =============================================================================
// RESPONSE MESSAGES
// =============================================================================

export const SUCCESS_MESSAGES = {
  PONG: 'pong',
  USER_CREATED: 'User created successfully'
} as const

export const ERROR_MESSAGES = {
  INTERNAL_SERVER_ERROR: 'Internal server error',
  RESOURCE_NOT_FOUND: 'Resource not found',
  VALIDATION_FAILED: 'Validation failed',
  AUTHENTICATION_REQUIRED: 'Authentication required',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',
  RESOURCE_ALREADY_EXISTS: 'Resource already exists',
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'User already exists',
  EMAIL_ALREADY_IN_USE: 'Email already in use'
} as const

// =============================================================================
// COMMON UTILITIES
// =============================================================================

export const ENVIRONMENT = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test'
} as const

export const TIMEOUTS = {
  IDENTITY_COUNT_DELAY: 1000,
  ELASTICSEARCH_RETRY_DELAY: 5000,
  ELASTICSEARCH_FLUSH_BYTES: 100
} as const

// =============================================================================
// DATABASE AND CONNECTIONS
// =============================================================================

export const DB_QUERY_LIMITS = {
  SINGLE_RECORD: 1,
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_OFFSET: 0
} as const

export const DEFAULT_PORTS = {
  POSTGRES: 5432,
  VALKEY: 6379,
  ELASTICSEARCH: 9200
} as const
