import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@/lib/auth.functions'
import { renderWithProviders } from '../../test/render'
import { UserMenu } from './UserMenu'

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

const renderMenu = (user: User | null) => {
  const routeTree = createRootRoute({ component: () => <UserMenu user={user} /> })
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ['/profile'] }) })
  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('UserMenu', () => {
  beforeEach(() => {
    // The router scrolls to the top of the new page, which jsdom cannot do
    vi.stubGlobal('scrollTo', () => {})
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('invites the guests to log in or register', async () => {
    vi.stubGlobal('fetch', async () => Response.json(null))
    renderMenu(null)

    const links = await screen.findAllByRole('link')
    expect(links.map(({ textContent }) => textContent)).toEqual(['Login', 'Register'])
  })

  it('opens the home page after the logout', async () => {
    vi.stubGlobal('fetch', async () => Response.json(null))
    const router = renderMenu(USER)

    fireEvent.click(await screen.findByRole('button', { name: 'Logout' }))

    await vi.waitFor(() => expect(router.state.location.href).toBe('/'))
  })

  it('tells that the logout has failed', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 500 }))
    const router = renderMenu(USER)

    fireEvent.click(await screen.findByRole('button', { name: 'Logout' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong, try again')
    expect(router.state.location.href).toBe('/profile')
  })
})
