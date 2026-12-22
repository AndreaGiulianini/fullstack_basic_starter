import * as z from 'zod'

// =============================================================================
// IDENTITY COUNT SCHEMAS
// =============================================================================

export const identityCountSchema = z
  .object({
    amount: z.int().min(0).describe('Count amount')
  })
  .describe('Identity count request and response')
