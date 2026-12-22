import { createMemoryHistory, createRouter } from '@tanstack/react-router'
import { describe, expect, it, vi } from 'vitest'
import { makeI18n } from '@/i18n'
import { getUser } from '@/lib/auth.functions'
import { makeStore } from '@/lib/store'
import { routeTree } from '@/routeTree.gen'

vi.mock('@/lib/auth.functions', () => ({ getUser: vi.fn() }))

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

/**
 * Open a page, and tell which one the visitor ends up on
 */
const open = async (page: string) => {
  const router = createRouter({
    routeTree,
    context: { store: makeStore(), i18n: makeI18n() },
    history: createMemoryHistory({ initialEntries: [page] })
  })
  await router.load()

  return router.state.location.href
}

describe('routes', () => {
  it.each([
    ['/profile', '/login?redirect=%2Fprofile'],
    ['/login', '/login'],
    ['/reset-password', '/reset-password']
  ])('leads the guests from %s to %s', async (page, destination) => {
    vi.mocked(getUser).mockResolvedValue(null)

    expect(await open(page)).toBe(destination)
  })

  it.each([
    ['/profile', '/profile'],
    ['/login', '/'],
    ['/register', '/'],
    ['/forgot-password', '/']
  ])('leads the users from %s to %s', async (page, destination) => {
    vi.mocked(getUser).mockResolvedValue(USER)

    expect(await open(page)).toBe(destination)
  })
})
