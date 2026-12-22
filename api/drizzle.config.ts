import { defineConfig } from 'drizzle-kit'
import { env } from './src/config/env.ts'

export default defineConfig({
  schema: './src/db/schema.ts',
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
