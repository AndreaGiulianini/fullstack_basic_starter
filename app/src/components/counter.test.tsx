import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Providers from '@/app/providers'
import messages from '../../messages/en.json'
import { Counter } from './counter'

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const count = () => screen.getByRole('status').textContent

describe('Counter', () => {
  beforeEach(() => {
    render(
      <NextIntlClientProvider locale='en' messages={messages}>
        <Providers>
          <Counter />
        </Providers>
      </NextIntlClientProvider>
    )
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('counts in the browser', () => {
    click('Increment value')
    click('Add Amount')
    expect(count()).toBe('3')

    click('Decrement value')
    expect(count()).toBe('2')
  })

  it('adds the amount only to an odd count', () => {
    click('Add if odd')
    expect(count()).toBe('0')

    click('Decrement value')
    click('Add if odd')
    expect(count()).toBe('1')
  })

  it('adds the amount confirmed by the API', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ amount: 5 }))

    click('Add Async')

    await vi.waitFor(() => expect(count()).toBe('5'))
  })

  it('shows that the API failed', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 503 }))

    click('Add Async')

    expect((await screen.findByRole('alert')).textContent).toBe('The request failed, try again')
    expect(count()).toBe('0')
  })
})
