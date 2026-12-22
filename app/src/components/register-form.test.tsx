import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { RegisterForm } from './register-form'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

const register = (confirmPassword: string) => {
  const fields = {
    Name: 'Ada',
    Email: 'ada@example.com',
    Password: 'correct-horse',
    'Confirm password': confirmPassword
  }

  for (const [label, value] of Object.entries(fields)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('RegisterForm', () => {
  beforeEach(() => {
    renderWithProviders(<RegisterForm />)
  })

  afterEach(() => {
    cleanup()
    push.mockClear()
    vi.unstubAllGlobals()
  })

  it('opens the home page with the new account', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ token: 'token' }))

    register('correct-horse')

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/'))
  })

  it('does not send two different passwords', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)

    register('other-horse')

    expect((await screen.findByRole('alert')).textContent).toBe('Passwords do not match')
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([
    [422, 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', 'This email address already has an account'],
    [400, 'PASSWORD_TOO_LONG', 'The password can have up to 100 characters'],
    [400, 'INVALID_EMAIL', 'Check the data you entered and try again']
  ])('explains the error %i %s', async (status, code, message) => {
    vi.stubGlobal('fetch', async () => Response.json({ code }, { status }))

    register('correct-horse')

    expect((await screen.findByRole('alert')).textContent).toBe(message)
  })
})
