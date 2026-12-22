import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeI18n } from '@/i18n'
import { makeStore } from '@/lib/store'
import { Counter } from './Counter'

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const count = () => screen.getByRole('status').textContent

describe('Counter', () => {
  beforeEach(() => {
    render(
      <I18nextProvider i18n={makeI18n()}>
        <ReduxProvider store={makeStore()}>
          <Counter />
        </ReduxProvider>
      </I18nextProvider>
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
