import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { ResetPasswordForm } from './ResetPasswordForm'

const onSuccess = vi.fn()

const savePassword = () => {
  for (const label of ['New password', 'Confirm password']) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: 'correct-horse' } })
  }
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))
}

describe('ResetPasswordForm', () => {
  beforeEach(() => {
    renderWithProviders(<ResetPasswordForm token='token' onSuccess={onSuccess} />)
  })

  afterEach(() => {
    cleanup()
    onSuccess.mockClear()
    vi.unstubAllGlobals()
  })

  it('tells that the password has changed', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ status: true }))

    savePassword()

    await vi.waitFor(() => expect(screen.getByRole('status').textContent).toBe('Your password has been changed.'))
    expect(onSuccess).toHaveBeenCalledOnce()
  })

  it.each([
    ['INVALID_TOKEN', 'This link has expired or was already used: ask for a new one.'],
    ['PASSWORD_TOO_LONG', 'The password can have up to 100 characters']
  ])('explains the error %s', async (code, message) => {
    vi.stubGlobal('fetch', async () => Response.json({ code }, { status: 400 }))

    savePassword()

    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
