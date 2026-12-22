import * as z from 'zod'

// =============================================================================
// USER SCHEMAS
// =============================================================================

/**
 * Name validation schema
 */
export const nameSchema = z.string().trim().min(1, 'Name is required').max(100, 'Name too long')

/**
 * What the API tells about a user: the other columns stay in the database
 */
export const userSchema = z
  .object({
    id: z.string().describe('Unique identifier'),
    name: z.string().describe('User full name'),
    email: z.email().describe('User email address'),
    image: z.string().nullable().describe('User profile image URL'),
    createdAt: z.date().describe('Account creation timestamp')
  })
  .describe('User data')
