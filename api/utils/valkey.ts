import { Valkey } from 'iovalkey'
import { env } from './env.ts'
import logger from './logger.ts'

const valkey = new Valkey({
  host: env.VALKEY_HOST,
  port: env.VALKEY_PORT,
  password: env.VALKEY_PASS,
  // With the cache down, fail at once: the default of 20 retries holds a request for over 30 seconds
  maxRetriesPerRequest: 1
})

valkey.on('error', (error) => logger.error(error, 'Valkey connection error'))

export default valkey
