import { createAuthClient } from 'better-auth/react'

/**
 * Better Auth in the browser, which reaches the API on the same origin as the
 * pages. A network error comes back in `error`, like the refusals of the API
 */
export const authClient = createAuthClient({
  fetchOptions: { customFetchImpl: (...request) => fetch(...request).catch(() => Response.error()) }
})
