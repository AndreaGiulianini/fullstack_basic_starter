import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fetch, setup, url } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, it } from 'vitest'

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', email_verified_at: null, image: null }

// Stands in for the API: it knows one user, only when the request comes from the frontend like for Sanctum.
// It answers the rest with the request it received
const api = createServer(({ url: path, headers }, response) => {
  const { cookie, origin } = headers
  const isUser = cookie === 'session=ada' && origin === new URL(url('/')).origin

  response.writeHead(path === '/api/user' && !isUser ? 401 : 200, {
    'content-type': 'application/json',
    'set-cookie': `session=renewed${headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`
  })
  response.end(JSON.stringify({ data: USER, path, cookie }))
})
await new Promise<void>((resolve) => api.listen(0, '127.0.0.1', resolve))
const { port } = api.address() as AddressInfo

describe('app', async () => {
  await setup({ env: { NUXT_API_URL: `http://127.0.0.1:${port}` } })

  afterAll(() => api.close())

  const open = (page: string, cookie = '') => fetch(page, { headers: { cookie }, redirect: 'manual' })

  it('renders the home page with the state of the API', async () => {
    const response = await open('/')

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('The API is online')
  })

  it('answers 404 on an unknown page', async () => {
    const response = await fetch('/unknown', { headers: { accept: 'text/html' } })

    expect(response.status).toBe(404)
    expect(await response.text()).toContain('This page does not exist')
  })

  it('sends the guests from the profile to the login', async () => {
    const response = await open('/profile')

    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('/login?redirect=/profile')
  })

  it('shows the profile to its user, and to no cache', async () => {
    const response = await open('/profile', 'session=ada')

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.text()).toContain('value="Ada"')
  })

  it('gives the browser the cookies that the API renews', async () => {
    const response = await open('/', 'session=ada')

    expect(response.headers.getSetCookie()).toContain('session=renewed')
  })

  it('tells the API that the browser came through HTTPS', async () => {
    const response = await fetch('/', { headers: { 'x-forwarded-proto': 'https' } })

    expect(response.headers.getSetCookie()).toContain('session=renewed; Secure')
  })

  it.each(['/login', '/register', '/forgot-password', '/reset-password'])(
    'sends the users from %s to the home page',
    async (page) => {
      const response = await open(page, 'session=ada')

      expect(response.status).toBe(302)
      expect(response.headers.get('location')).toBe('/')
    }
  )

  it('sends the /api requests to the API, with their cookies', async () => {
    const response = await open('/api/users?page=1', 'session=ada')

    expect(await response.json()).toMatchObject({ path: '/api/users?page=1', cookie: 'session=ada' })
  })
})
