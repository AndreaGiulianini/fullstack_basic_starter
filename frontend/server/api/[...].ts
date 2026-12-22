import { defineEventHandler, proxyRequest } from 'h3'

// During the server render, the /api requests go straight to the API container.
// Those of the browser do not get here: Traefik sends them to the API by itself
export default defineEventHandler((event) => proxyRequest(event, useRuntimeConfig(event).apiUrl + event.path))
