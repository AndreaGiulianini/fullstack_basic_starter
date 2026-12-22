import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { build, TEST_USER } from '../helper.ts'

describe('GET /api/users/me', () => {
  it('answers 401 without a session', async (t) => {
    const { app } = await build(t)

    const response = await app.inject('/api/users/me')

    assert.equal(response.statusCode, 401)
    assert.deepEqual(response.json(), { statusCode: 401, error: 'Unauthorized', message: 'Authentication required' })
  })

  it('answers with the authenticated user', async (t) => {
    const { app, signUp } = await build(t)
    const { id, email, cookies } = await signUp()

    const response = await app.inject({ url: '/api/users/me', cookies })

    assert.equal(response.statusCode, 200)
    const { createdAt, ...user } = response.json()
    assert.deepEqual(user, { id, name: TEST_USER.name, email, image: null })
    assert.ok(Date.parse(createdAt))
  })

  it('hides the details of a server error', async (t) => {
    const { app, signUp } = await build(t)
    const { cookies } = await signUp()
    t.mock.method(app.usersRepository, 'findById', async () => {
      throw new Error('The password of the database is wrong')
    })

    const response = await app.inject({ url: '/api/users/me', cookies })

    assert.equal(response.statusCode, 500)
    assert.equal(response.json().message, 'Internal Server Error')
  })
})
