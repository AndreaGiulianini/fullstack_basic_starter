import { ecsFormat } from '@elastic/ecs-pino-format'
import pino from 'pino'
import pinoElastic from 'pino-elasticsearch'
import { ENVIRONMENT, TIMEOUTS } from './constants.ts'
import { env } from './env.ts'

// =============================================================================
// LOGGER CONFIGURATION
// ECS lines for the console and, when configured, for Elasticsearch
// =============================================================================

// Determine log level based on environment
const level = env.ENV === ENVIRONMENT.PRODUCTION ? 'info' : 'debug'

/**
 * Console stream: readable lines in development, JSON everywhere else
 */
const createConsoleStream = async () => {
  if (env.ENV !== ENVIRONMENT.DEVELOPMENT) {
    return process.stdout
  }
  // Dev dependency, absent from the production image
  const { default: pretty } = await import('pino-pretty')
  return pretty({
    messageKey: 'message',
    levelKey: 'log\\.level',
    timestampKey: '@timestamp',
    translateTime: 'SYS:standard',
    ignore: 'ecs\\.version,process\\.pid,host\\.hostname,service\\.name,service\\.environment,event\\.dataset',
    singleLine: true
  })
}

// =============================================================================
// ELASTICSEARCH STREAM
// =============================================================================

// The package is CommonJS but its types declare an ES default export
const createElasticsearchStream = pinoElastic as unknown as typeof pinoElastic.default

/**
 * Ships the logs to Elasticsearch. A stream stops for good at its first failed
 * write, so another one takes its place: the lines logged in the meantime only
 * reach the console
 */
const createElasticsearchDestination = (): pino.DestinationStream => {
  // Create a fallback logger for Elasticsearch errors (avoiding circular logging)
  const fallbackLogger = pino({ level: 'error' }, process.stderr)
  let current: ReturnType<typeof createElasticsearchStream> | undefined

  const connect = () => {
    const stream = createElasticsearchStream({
      index: 'api-logs',
      node: `http://${env.ELASTICSEARCH_HOST}:${env.ELASTICSEARCH_PORT}`,
      auth: env.ELASTICSEARCH_USERNAME
        ? { username: env.ELASTICSEARCH_USERNAME, password: env.ELASTICSEARCH_PASSWORD ?? '' }
        : undefined,
      opType: 'index',
      flushBytes: TIMEOUTS.ELASTICSEARCH_FLUSH_BYTES
    })

    // Handle Elasticsearch insertion errors
    stream.on('insertError', (error) => fallbackLogger.error(error, 'Elasticsearch insert error'))

    // Handle Elasticsearch connection errors
    stream.on('error', (error) => {
      fallbackLogger.error(error, 'Elasticsearch client error')
      if (stream === current) {
        current = undefined
        setTimeout(connect, TIMEOUTS.ELASTICSEARCH_RETRY_DELAY).unref()
      }
    })

    current = stream
  }

  connect()

  return { write: (line) => current?.write(line) }
}

// =============================================================================
// LOGGER INSTANCE
// =============================================================================

const streams: pino.StreamEntry[] = [{ level, stream: await createConsoleStream() }]

// Add Elasticsearch stream if configured
if (env.ELASTICSEARCH_HOST) {
  streams.push({ level, stream: createElasticsearchDestination() })
}

const logger = pino(
  {
    level,
    ...ecsFormat({ serviceName: 'api', serviceEnvironment: env.ENV })
  },
  pino.multistream(streams)
)

export default logger
