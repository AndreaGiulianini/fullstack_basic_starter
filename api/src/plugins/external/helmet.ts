import helmet, { type FastifyHelmetOptions } from '@fastify/helmet'

// =============================================================================
// HELMET PLUGIN
// Adds the basic security headers to every response
// =============================================================================

export const autoConfig: FastifyHelmetOptions = {
  // The only page is /reference, and its script does not run under the default policy
  contentSecurityPolicy: false
}

export default helmet
