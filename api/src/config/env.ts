import * as z from 'zod'
import { DEFAULT_PORTS, ENVIRONMENT } from './constants.ts'

// =============================================================================
// ENVIRONMENT VARIABLES
// Validated once at startup: a missing or wrong variable stops the API here
// =============================================================================

const portSchema = z.coerce.number().int().min(1).max(65535)

const envSchema = z.object({
  ENV: z.enum(ENVIRONMENT).default(ENVIRONMENT.DEVELOPMENT),

  PORT: portSchema.default(DEFAULT_PORTS.API),

  // Public address of the app: Better Auth rejects browser requests from any other origin
  BASE_URL: z.url().default('http://localhost'),

  // Database
  DB_HOST: z.string(),
  DB_USER: z.string(),
  DB_PASS: z.string(),
  DB_NAME: z.string(),
  DB_PORT: portSchema.default(DEFAULT_PORTS.POSTGRES),

  // Valkey
  VALKEY_HOST: z.string(),
  VALKEY_PASS: z.string().optional(),
  VALKEY_PORT: portSchema.default(DEFAULT_PORTS.VALKEY),

  // Elasticsearch: without a host, logs only go to the console
  ELASTICSEARCH_HOST: z.string().optional(),
  ELASTICSEARCH_PORT: portSchema.default(DEFAULT_PORTS.ELASTICSEARCH),
  ELASTICSEARCH_USERNAME: z.string().optional(),
  ELASTICSEARCH_PASSWORD: z.string().optional(),

  // Signs the session cookies
  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters')
})

// Docker Compose passes a variable missing from .env as an empty string
const definedVariables = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== ''))
const result = envSchema.safeParse(definedVariables)

if (!result.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
}

export const env = result.data
