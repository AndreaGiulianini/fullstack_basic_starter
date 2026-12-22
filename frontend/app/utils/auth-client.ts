import { createAuthClient } from 'better-auth/vue'

// It calls the API on the same origin as the pages, and throws what the API refuses
export const authClient = createAuthClient({ fetchOptions: { throw: true } })
