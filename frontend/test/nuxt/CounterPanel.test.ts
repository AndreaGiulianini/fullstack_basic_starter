import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it } from 'vitest'
import { CounterPanel } from '#components'

const mountCounter = async () => {
  const wrapper = await mountSuspended(CounterPanel)
  const button = (name: string) => wrapper.findAll('button').find((element) => element.text() === name)

  return {
    count: () => wrapper.get('[data-testid=count]').text(),
    status: () => wrapper.get('[role=status]').text(),
    click: (name: string) => button(name)?.trigger('click')
  }
}

describe('CounterPanel', () => {
  beforeEach(() => useCounterStore().$reset())

  it('counts in the browser', async () => {
    const counter = await mountCounter()

    await counter.click('+')
    await counter.click('Increment')
    expect(counter.count()).toBe('3')

    await counter.click('-')
    expect(counter.count()).toBe('2')

    await counter.click('Reset')
    expect(counter.count()).toBe('0')
  })

  it('adds the amount confirmed by the API', async () => {
    registerEndpoint('/api/identity-count', { method: 'POST', handler: () => ({ amount: 5 }) })
    const counter = await mountCounter()

    await counter.click('Increment Async')

    await expect.poll(counter.count).toBe('5')
    expect(counter.status()).toBe('Status: Idle')
  })

  it('shows that the API failed', async () => {
    registerEndpoint('/api/identity-count', {
      method: 'POST',
      handler: () => {
        throw createError({ status: 500 })
      }
    })
    const counter = await mountCounter()

    await counter.click('Increment Async')

    await expect.poll(counter.status).toBe('Status: Failed')
    expect(counter.count()).toBe('0')
  })
})
