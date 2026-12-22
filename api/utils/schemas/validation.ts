import * as z from 'zod'
import { SECURITY } from '../constants.ts'

// =============================================================================
// ZOD VALIDATION SCHEMAS
// All validation schemas centralized here
// Single source of truth for data validation, serialization and OpenAPI documentation
// =============================================================================

// =============================================================================
// BASIC FIELD SCHEMAS
// Reusable field-level validation schemas
// =============================================================================

/**
 * Email validation with transformation
 */
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .check(z.email('Invalid email format'))
  .describe('User email address')

/**
 * Name validation schema
 */
export const nameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Name too long')
  .describe('User full name')

/**
 * Password validation schema
 */
const passwordSchema = z
  .string()
  .min(SECURITY.PASSWORD_MIN_LENGTH, `Password must be at least ${SECURITY.PASSWORD_MIN_LENGTH} characters`)
  .max(SECURITY.PASSWORD_MAX_LENGTH, 'Password too long')
  .describe('User password')

/**
 * Text ID validation (for URLs and references)
 */
const textIdSchema = z.string().min(1, 'ID is required').describe('Unique identifier')

// =============================================================================
// USER VALIDATION SCHEMAS
// =============================================================================

/**
 * Schema for creating a new user
 */
export const createUserBodySchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema
  })
  .describe('User creation data')

/**
 * Schema for user route parameters (ID)
 */
export const userParamsSchema = z
  .object({
    id: textIdSchema
  })
  .describe('User route parameters')

/**
 * Schema for safe user data (without password)
 */
const safeUserSchema = z
  .object({
    id: textIdSchema,
    name: z.string().nullable().describe('User full name'),
    email: z.email().describe('User email address'),
    image: z.string().nullable().describe('User profile image URL'),
    createdAt: z.iso.datetime().describe('Account creation timestamp')
  })
  .describe('Safe user data without sensitive information')

/**
 * Schema for user update data
 */
export const updateUserBodySchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    image: z.url().optional().describe('User profile image URL')
  })
  .describe('User update data')

// =============================================================================
// RESPONSE SCHEMAS
// =============================================================================

/**
 * Factory function for success response schemas
 */
const createSuccessResponseSchema = <T extends z.ZodType>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    message: z.string().optional().describe('Optional success message')
  })

/**
 * User creation response schema
 */
export const createUserResponseSchema = createSuccessResponseSchema(safeUserSchema).describe(
  'User creation success response'
)

/**
 * Get user response schema
 */
export const getUserResponseSchema = createSuccessResponseSchema(safeUserSchema).describe('Get user success response')

/**
 * Error response schema
 */
export const errorResponseSchema = z
  .object({
    success: z.literal(false),
    error: z.object({
      message: z.string().describe('Error message'),
      code: z.string().describe('Error code'),
      statusCode: z.number().describe('HTTP status code'),
      timestamp: z.iso.datetime().describe('Error timestamp'),
      path: z.string().describe('Request path'),
      details: z
        .array(
          z.object({
            field: z.string().describe('Field with error'),
            message: z.string().describe('Error message for field'),
            code: z.string().describe('Error code for field')
          })
        )
        .optional()
        .describe('Detailed validation errors')
    })
  })
  .describe('Error API response')

// =============================================================================
// TEST/UTILITY SCHEMAS
// =============================================================================

/**
 * Healthcheck response schema
 */
export const healthcheckResponseSchema = z
  .object({
    success: z.literal(true),
    message: z.string().describe('Health status message')
  })
  .describe('Health check response')

/**
 * Identity count request schema (for testing)
 */
export const identityCountBodySchema = z
  .object({
    amount: z.number().int().min(0).describe('Count amount')
  })
  .describe('Identity count request')

/**
 * Identity count response schema (for testing)
 */
export const identityCountResponseSchema = z
  .object({
    success: z.literal(true),
    amount: z.number().int().describe('Returned count amount')
  })
  .describe('Identity count response')

// =============================================================================
// TYPES
// Inferred from the schemas above
// =============================================================================

export type CreateUserData = z.infer<typeof createUserBodySchema>
export type UpdateUserData = z.infer<typeof updateUserBodySchema>
export type SafeUser = z.infer<typeof safeUserSchema>
export type ErrorResponse = z.infer<typeof errorResponseSchema>
