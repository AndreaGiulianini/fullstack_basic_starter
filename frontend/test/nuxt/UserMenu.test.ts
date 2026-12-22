import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UserMenu } from '#components'

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

const { navigateTo, reloadNuxtApp, signOut, useSession } = vi.hoisted(() => ({
  navigateTo: vi.fn(),
  reloadNuxtApp: vi.fn(),
  signOut: vi.fn(),
  useSession: vi.fn()
}))
mockNuxtImport('authClient', () => ({ signOut, useSession }))
mockNuxtImport('navigateTo', () => navigateTo)
mockNuxtImport('reloadNuxtApp', () => reloadNuxtApp)

enableAutoUnmount(afterEach)

describe('UserMenu', () => {
  const session = ref()

  beforeEach(() => {
    session.value = { data: { user: USER }, isPending: false, error: null }
    useSession.mockReturnValue(session)
    useAuthStore().user = USER
  })

  afterEach(() => {
    vi.resetAllMocks()
    useAuthStore().$reset()
  })

  it('opens the home page after the logout', async () => {
    const wrapper = await mountSuspended(UserMenu)

    await wrapper.get('button').trigger('click')

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/'))
    expect(wrapper.text()).toBe('LoginRegister')
  })

  it('tells that the logout has failed', async () => {
    signOut.mockRejectedValue(new TypeError('Failed to fetch'))
    const wrapper = await mountSuspended(UserMenu)

    await wrapper.get('button').trigger('click')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe('Something went wrong, try again'))
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('loads the page again when the session has ended in another tab', async () => {
    await mountSuspended(UserMenu)

    session.value = { data: null, isPending: false, error: null }

    await vi.waitFor(() => expect(reloadNuxtApp).toHaveBeenCalledOnce())
  })
})
