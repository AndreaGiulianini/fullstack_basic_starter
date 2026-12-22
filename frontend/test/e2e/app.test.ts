import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fetch, setup, url } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, it } from 'vitest'

// Stands in for the API: it answers with the request it received
const api = createServer(({ url, headers }, response) => {
  response.setHeader('content-type', 'application/json')
  response.end(JSON.stringify({ status: 'up', url, cookie: headers.cookie, origin: headers.origin }))
})
await new Promise<void>((resolve) => api.listen(0, '127.0.0.1', resolve))
const { port } = api.address() as AddressInfo

describe('app', async () => {
  await setup({ env: { NUXT_API_URL: `http://127.0.0.1:${port}` } })

  afterAll(() => api.close())

  it('renders the home page with the state of the API', async () => {
    const response = await fetch('/')

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('The API is online')
  })

  it('answers 404 on an unknown page', async () => {
    const response = await fetch('/unknown', { headers: { accept: 'text/html' } })

    expect(response.status).toBe(404)
    expect(await response.text()).toContain('This page does not exist')
  })

  it('sends the /api requests to the API, as coming from the frontend', async () => {
    const response = await fetch('/api/user?full=1', { headers: { cookie: 'session=abc' } })

    expect(await response.json()).toMatchObject({
      url: '/api/user?full=1',
      cookie: 'session=abc',
      origin: new URL(url('/')).origin
    })
  })
})
