import * as z from 'zod'

// =============================================================================
// HEALTH SCHEMAS
// =============================================================================

export const healthSchema = z
  .object({
    status: z.literal('ok').describe('The API reaches the database and Valkey')
  })
  .describe('Health check response')
