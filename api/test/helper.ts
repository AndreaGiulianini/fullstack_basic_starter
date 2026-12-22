import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import type { TestContext } from 'node:test'
import Fastify from 'fastify'
import service from '../src/app.ts'

export const TEST_USER = { name: 'Test User', password: 'test-password' } as const

/**
 * Build the application as server.ts does, without listening on a port. At the
 * end of the test it closes, after deleting the users signed up with `signUp`
 */
export const build = async (t: TestContext) => {
  const app = Fastify()
  await app.register(service)

  const userIds: string[] = []

  const signUp = async () => {
    const email = `test-${randomUUID()}@example.com`
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-up/email',
      payload: { ...TEST_USER, email }
    })
    assert.equal(response.statusCode, 200, response.body)

    const { id } = response.json().user
    userIds.push(id)

    // Send these cookies with a request to make it as the new user
    return { id, email, cookies: Object.fromEntries(response.cookies.map(({ name, value }) => [name, value])) }
  }

  t.after(async () => {
    const { internalAdapter } = await app.auth.$context
    for (const id of userIds) {
      await internalAdapter.deleteUser(id)
    }
    await app.close()
  })

  return { app, signUp }
}
