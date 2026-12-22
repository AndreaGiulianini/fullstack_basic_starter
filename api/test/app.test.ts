import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { build } from './helper.ts'

describe('app', () => {
  it('answers 404 to an unknown route', async (t) => {
    const { app } = await build(t)

    const response = await app.inject('/api/unknown')

    assert.equal(response.statusCode, 404)
    assert.deepEqual(response.json(), { statusCode: 404, error: 'Not Found', message: 'Not Found' })
  })

  it('documents its routes', async (t) => {
    const { app } = await build(t)

    const response = await app.inject('/reference/openapi.json')

    assert.equal(response.statusCode, 200)
    assert.deepEqual(Object.keys(response.json().paths), ['/api/health', '/api/identity-count', '/api/users/me'])
  })
})
