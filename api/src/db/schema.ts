import { boolean, index, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

// =============================================================================
// DATABASE SCHEMA DEFINITIONS
// All Drizzle table definitions centralized here, as Better Auth expects them
// Single source of truth for database structure: populate.sh applies it
// The sessions are not here because they live in Valkey (see plugins/app/auth.ts)
// =============================================================================

/**
 * Users table - Main user entity
 */
export const user = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull()
})

/**
 * Accounts table - Passwords (hashed) and OAuth provider accounts
 */
export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .$onUpdate(() => new Date())
      .notNull()
  },
  (table) => [index('account_user_id_idx').on(table.userId)]
)

// =============================================================================
// DATABASE TYPES
// =============================================================================

/**
 * User entity type (inferred from Drizzle schema)
 */
export type User = typeof user.$inferSelect
