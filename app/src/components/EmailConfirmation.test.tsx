import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { EmailConfirmation } from './EmailConfirmation'

const refresh = vi.fn()

const renderConfirmation = (hasInvalidLink: boolean) =>
  renderWithProviders(<EmailConfirmation email='ada@example.com' hasInvalidLink={hasInvalidLink} refresh={refresh} />)
const sendAgain = () => fireEvent.click(screen.getByRole('button', { name: 'Send the email again' }))

describe('EmailConfirmation', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('tells that the link is no longer valid, and sends a new one', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ status: true }))
    renderConfirmation(true)
    expect(screen.getByText('The link to confirm ada@example.com is no longer valid.')).toBeDefined()

    sendAgain()

    await vi.waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/^Email sent/))
    expect(refresh).not.toHaveBeenCalled()
  })

  it('loads the user again when the address is already confirmed', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ code: 'EMAIL_ALREADY_VERIFIED' }, { status: 400 }))
    renderConfirmation(false)

    sendAgain()

    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce())
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
