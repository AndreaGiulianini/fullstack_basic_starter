import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { build } from '../helper.ts'

describe('GET /api/health', () => {
  it('answers 200 when the services are up', async (t) => {
    const { app } = await build(t)

    const response = await app.inject('/api/health')

    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.json(), { status: 'ok' })
  })

  it('answers 503 when a service is down', async (t) => {
    const { app } = await build(t)
    t.mock.method(app.valkey, 'ping', async () => {
      throw new Error('Connection is closed.')
    })

    const response = await app.inject('/api/health')

    assert.equal(response.statusCode, 503)
  })
})
