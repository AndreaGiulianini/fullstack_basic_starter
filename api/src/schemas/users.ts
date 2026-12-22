import * as z from 'zod'

// =============================================================================
// USER SCHEMAS
// =============================================================================

/**
 * The part of a user that its owner can edit
 */
export const profileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name too long'),
    image: z
      .url({ protocol: /^https?$/, error: 'The image must be an http or https address' })
      .max(2048, 'Image address too long')
      .nullable()
  })
  .partial()

/**
 * What the API tells about a user: the other columns stay in the database
 */
export const userSchema = z
  .object({
    id: z.string().describe('Unique identifier'),
    name: z.string().describe('User full name'),
    email: z.email().describe('User email address'),
    emailVerified: z.boolean().describe('Whether the user has confirmed the email address'),
    image: z.string().nullable().describe('User profile image URL'),
    createdAt: z.date().describe('Account creation timestamp')
  })
  .describe('User data')
