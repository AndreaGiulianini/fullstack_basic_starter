import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authClient } from '@/lib/auth-client'
import { renderWithProviders } from '../../test/render'
import { UserMenu } from './user-menu'

vi.mock('@/lib/auth-client', () => ({ authClient: { useSession: vi.fn(), signOut: vi.fn() } }))

const renderMenu = (session: object) => {
  vi.mocked(authClient.useSession, { partial: true }).mockReturnValue(session)
  renderWithProviders(<UserMenu />)
}

describe('UserMenu', () => {
  afterEach(cleanup)

  it('invites the guests to log in or register', () => {
    renderMenu({ data: null, isPending: false })

    expect(screen.getAllByRole('link').map(({ textContent }) => textContent)).toEqual(['Login', 'Register'])
  })

  it('leads the users to their profile', () => {
    renderMenu({ data: { user: { name: 'Ada', image: null } }, isPending: false })

    expect(screen.getByRole('link', { name: /Ada/ }).getAttribute('href')).toBe('/profile')
    expect(screen.getByRole('button', { name: 'Logout' })).toBeDefined()
  })

  it('tells that the logout has failed', async () => {
    vi.mocked(authClient.signOut).mockResolvedValue({ data: null, error: { status: 500, statusText: '' } })
    renderMenu({ data: { user: { name: 'Ada', image: null } }, isPending: false })

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong, try again')
  })
})
