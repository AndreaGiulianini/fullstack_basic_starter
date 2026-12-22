import * as z from 'zod'

// =============================================================================
// ERROR SCHEMA
// The answer of every failed request (see plugins/app/error-handler.ts)
// =============================================================================

export const errorSchema = z
  .object({
    statusCode: z.int().min(400).max(599).describe('HTTP status code'),
    code: z.string().optional().describe('Error code'),
    error: z.string().describe('HTTP status text'),
    message: z.string().describe('Error message'),
    details: z
      .array(
        z.object({
          field: z.string().describe('Field with error'),
          message: z.string().describe('Error message for field')
        })
      )
      .optional()
      .describe('Detailed validation errors')
  })
  .describe('Error API response')
