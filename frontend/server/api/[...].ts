import { defineEventHandler, getRequestURL, proxyRequest } from 'h3'

// During the server render, /api requests go straight to the API container.
// The browser gets here only without Traefik, for example with `npm run dev` on the host
export default defineEventHandler((event) => {
  const { apiUrl } = useRuntimeConfig(event)

  // Sanctum accepts the session cookie only from the frontend, which it recognises by its origin
  return proxyRequest(event, apiUrl + event.path, { headers: { origin: getRequestURL(event).origin } })
})
