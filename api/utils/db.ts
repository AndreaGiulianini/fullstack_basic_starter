import { drizzle } from 'drizzle-orm/node-postgres'
import { env } from './env.ts'
import logger from './logger.ts'

// Database connection
const db = drizzle({
  connection: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASS,
    database: env.DB_NAME
  }
})

// Without a listener, a connection closed by the server while idle stops the whole process
db.$client.on('error', (error) => logger.error(error, 'PostgreSQL connection error'))

export default db
