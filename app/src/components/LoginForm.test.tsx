import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { LoginForm } from './LoginForm'

const onSuccess = vi.fn()

const email = () => screen.getByLabelText<HTMLInputElement>('Email')
const logIn = () => {
  fireEvent.change(email(), { target: { value: 'ada@example.com' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } })
  fireEvent.click(screen.getByRole('button', { name: 'Login' }))
}

describe('LoginForm', () => {
  beforeEach(() => {
    renderWithProviders(<LoginForm onSuccess={onSuccess} />)
  })

  afterEach(() => {
    cleanup()
    onSuccess.mockClear()
    vi.unstubAllGlobals()
  })

  it('logs in', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ token: 'token' }))

    logIn()

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
  })

  it('tells that the password is wrong, and keeps the email', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ code: 'INVALID_EMAIL_OR_PASSWORD' }, { status: 401 }))

    logIn()

    expect((await screen.findByRole('alert')).textContent).toBe('Wrong email or password')
    expect(email().value).toBe('ada@example.com')
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('logs in after a wrong password', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 401 }))
    logIn()
    await screen.findByRole('alert')

    vi.stubGlobal('fetch', async () => Response.json({ token: 'token' }))
    logIn()

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('tells that the attempts were too many', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 429 }))

    logIn()

    expect((await screen.findByRole('alert')).textContent).toBe('Too many attempts: wait a minute and try again')
  })
})
