import { defineEventHandler, proxyRequest } from 'h3'

// During the server render, /api requests go straight to the API container.
// The browser gets here only without Traefik, for example with `npm run dev` on the host
export default defineEventHandler((event) => proxyRequest(event, useRuntimeConfig(event).apiUrl + event.path))
