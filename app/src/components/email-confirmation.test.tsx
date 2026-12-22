import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { EmailConfirmation } from './email-confirmation'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))

const sendAgain = () => fireEvent.click(screen.getByRole('button', { name: 'Send the email again' }))

describe('EmailConfirmation', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('tells that the link is no longer valid, and sends a new one', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ status: true }))
    renderWithProviders(<EmailConfirmation email='ada@example.com' hasInvalidLink />)
    expect(screen.getByText('The link to confirm ada@example.com is no longer valid.')).toBeDefined()

    sendAgain()

    await vi.waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/^Email sent/))
  })

  it('refreshes the page when the address is already confirmed', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ code: 'EMAIL_ALREADY_VERIFIED' }, { status: 400 }))
    renderWithProviders(<EmailConfirmation email='ada@example.com' hasInvalidLink={false} />)

    sendAgain()

    await vi.waitFor(() => expect(refresh).toHaveBeenCalled())
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
