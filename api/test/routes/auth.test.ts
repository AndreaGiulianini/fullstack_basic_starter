import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SECURITY } from '../../src/config/constants.ts'
import { env } from '../../src/config/env.ts'
import { build, TEST_USER } from '../helper.ts'

describe('/api/auth', () => {
  it('signs in a user with the right password', async (t) => {
    const { app, signUp } = await build(t)
    const { email } = await signUp()

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      payload: { email, password: TEST_USER.password }
    })

    assert.equal(response.statusCode, 200)
    assert.ok(response.cookies.some(({ name, httpOnly }) => name === 'better-auth.session_token' && httpOnly))
  })

  it('answers 401 to a wrong password', async (t) => {
    const { app, signUp } = await build(t)
    const { email } = await signUp()

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      payload: { email, password: 'wrong-password' }
    })

    assert.equal(response.statusCode, 401)
  })

  it('refuses a blank name', async (t) => {
    const { app } = await build(t)

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-up/email',
      payload: { ...TEST_USER, name: ' ', email: 'blank-name@example.com' }
    })

    assert.equal(response.statusCode, 400)
    assert.equal(response.json().message, 'Name is required')
  })

  it('refuses an image that is not a web address', async (t) => {
    const { app, signUp } = await build(t)
    const { cookies } = await signUp()

    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/update-user',
      headers: { origin: env.BASE_URL },
      cookies,
      payload: { image: 'javascript:alert(1)' }
    })

    assert.equal(response.statusCode, 400)
    assert.equal(response.json().message, 'The image must be an http or https address')
  })

  it('confirms the email with the link sent at the sign-up', async (t) => {
    const { app, signUp, lastLink } = await build(t)
    const { cookies } = await signUp()

    const response = await app.inject(lastLink())

    assert.equal(response.statusCode, 302)
    const user = await app.inject({ url: '/api/users/me', cookies })
    assert.equal(user.json().emailVerified, true)
  })

  it('changes a forgotten password with the link sent by email', async (t) => {
    const { app, signUp, lastLink } = await build(t)
    const { email, cookies } = await signUp()
    const password = 'new-password'

    await app.inject({
      method: 'POST',
      url: '/api/auth/request-password-reset',
      payload: { email, redirectTo: '/reset-password' }
    })
    const { headers } = await app.inject(lastLink())
    const page = new URL(String(headers.location), env.BASE_URL)
    assert.equal(page.pathname, '/reset-password')

    const reset = await app.inject({
      method: 'POST',
      url: '/api/auth/reset-password',
      payload: { token: page.searchParams.get('token'), newPassword: password }
    })
    assert.equal(reset.statusCode, 200)

    const signIn = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      payload: { email, password }
    })
    assert.equal(signIn.statusCode, 200)

    // The sessions opened with the old password have ended
    const user = await app.inject({ url: '/api/users/me', cookies })
    assert.equal(user.statusCode, 401)
  })

  it('extends a session only when the browser asks for it', async (t) => {
    const { app, signUp } = await build(t)
    const { cookies } = await signUp()
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 2 * SECURITY.SESSION_UPDATE_AGE * 1000 })

    const read = await app.inject({ url: '/api/auth/get-session', cookies })
    assert.equal(read.json().needsRefresh, true)
    assert.deepEqual(read.cookies, [])

    const extended = await app.inject({
      method: 'POST',
      url: '/api/auth/get-session',
      headers: { origin: env.BASE_URL },
      cookies
    })
    assert.equal(extended.statusCode, 200)
    assert.ok(extended.cookies.some(({ maxAge }) => maxAge === SECURITY.SESSION_EXPIRY))
  })
})
