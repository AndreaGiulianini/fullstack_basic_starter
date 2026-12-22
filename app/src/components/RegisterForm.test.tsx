import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { RegisterForm } from './RegisterForm'

const onSuccess = vi.fn()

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
    renderWithProviders(<RegisterForm onSuccess={onSuccess} />)
  })

  afterEach(() => {
    cleanup()
    onSuccess.mockClear()
    vi.unstubAllGlobals()
  })

  it('does not send two different passwords, and accepts the correction', async () => {
    const fetch = vi.fn(async () => Response.json({ token: 'token' }))
    vi.stubGlobal('fetch', fetch)

    register('other-horse')
    expect((await screen.findByRole('alert')).textContent).toBe('Passwords do not match')
    expect(fetch).not.toHaveBeenCalled()

    register('correct-horse')
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
  })

  it.each([
    [422, 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', 'This email address already has an account'],
    [400, 'PASSWORD_TOO_LONG', 'The password can have up to 100 characters'],
    [400, 'INVALID_EMAIL', 'Check the data you entered and try again']
  ])('explains the error %i %s', async (status, code, message) => {
    vi.stubGlobal('fetch', async () => Response.json({ code }, { status }))

    register('correct-horse')

    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
