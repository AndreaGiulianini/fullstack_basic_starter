import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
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
})
