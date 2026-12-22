import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { build } from '../helper.ts'

describe('POST /api/identity-count', () => {
  it('sends back the amount', async (t) => {
    const { app } = await build(t)

    const response = await app.inject({ method: 'POST', url: '/api/identity-count', payload: { amount: 5 } })

    assert.equal(response.statusCode, 200)
    assert.deepEqual(response.json(), { amount: 5 })
  })

  it('tells which field is wrong', async (t) => {
    const { app } = await build(t)

    const response = await app.inject({ method: 'POST', url: '/api/identity-count', payload: { amount: -1 } })

    assert.equal(response.statusCode, 400)
    assert.equal(response.json().message, 'Validation failed')
    assert.equal(response.json().details[0].field, 'amount')
  })
})
