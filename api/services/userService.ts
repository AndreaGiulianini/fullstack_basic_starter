import { APIError } from 'better-auth/api'
import { eq } from 'drizzle-orm'
import { AppError, ConflictError, NotFoundError } from '../utils/appError.ts'
import { auth } from '../utils/auth.ts'
import { DB_QUERY_LIMITS, ERROR_MESSAGES } from '../utils/constants.ts'
import db from '../utils/db.ts'
import { type CreateUserData, type UpdateUserData, type User, user } from '../utils/schemas/index.ts'

// =============================================================================
// USER SERVICE - DIRECT DRIZZLE ACCESS
// Simplified service layer with direct database access
// Error handling is done by middleware - services just throw errors
// =============================================================================

/**
 * Create a new user via Better Auth
 */
export async function createUser(data: CreateUserData): Promise<User> {
  // Check if user already exists
  const existingUser = await findUserByEmail(data.email)
  if (existingUser) {
    throw new ConflictError(ERROR_MESSAGES.USER_ALREADY_EXISTS)
  }

  // Create user via Better Auth API for secure password handling
  const result = await auth.api.signUpEmail({ body: data }).catch((error) => {
    if (error instanceof APIError) {
      throw new AppError(error.message, error.statusCode)
    }
    throw error
  })

  return { ...result.user, image: result.user.image ?? null }
}

/**
 * Find user by ID
 */
export async function findUserById(id: string): Promise<User | undefined> {
  const [foundUser] = await db.select().from(user).where(eq(user.id, id)).limit(DB_QUERY_LIMITS.SINGLE_RECORD)
  return foundUser
}

/**
 * Find user by email
 */
export async function findUserByEmail(email: string): Promise<User | undefined> {
  const [foundUser] = await db.select().from(user).where(eq(user.email, email)).limit(DB_QUERY_LIMITS.SINGLE_RECORD)
  return foundUser
}

/**
 * Update user data (excluding password - use Better Auth for that)
 */
export async function updateUser(id: string, data: UpdateUserData): Promise<User> {
  // Check email uniqueness
  if (data.email) {
    const emailOwner = await findUserByEmail(data.email)
    if (emailOwner && emailOwner.id !== id) {
      throw new ConflictError(ERROR_MESSAGES.EMAIL_ALREADY_IN_USE)
    }
  }

  // Update user directly in database
  const [updatedUser] = await db
    .update(user)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(user.id, id))
    .returning()

  if (!updatedUser) {
    throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND)
  }

  return updatedUser
}

/**
 * Delete user (the foreign keys delete the sessions and accounts too)
 */
export async function deleteUser(id: string): Promise<void> {
  const { rowCount } = await db.delete(user).where(eq(user.id, id))

  if (!rowCount) {
    throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND)
  }
}

/**
 * Get all users (with pagination)
 */
export async function findAllUsers(options: { limit?: number; offset?: number } = {}): Promise<User[]> {
  const { limit = DB_QUERY_LIMITS.DEFAULT_PAGE_SIZE, offset = DB_QUERY_LIMITS.DEFAULT_OFFSET } = options

  return db.select().from(user).orderBy(user.createdAt).limit(limit).offset(offset)
}

/**
 * Check if user exists by ID
 */
export async function userExists(id: string): Promise<boolean> {
  const foundUser = await findUserById(id)
  return !!foundUser
}
