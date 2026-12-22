import { defineConfig } from 'drizzle-kit'
import { env } from './utils/env.ts'

export default defineConfig({
  schema: ['./utils/schemas/database.ts'],
  dialect: 'postgresql',
  dbCredentials: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASS,
    database: env.DB_NAME,
    ssl: false // drizzle-kit asks for TLS unless told otherwise
  }
})
