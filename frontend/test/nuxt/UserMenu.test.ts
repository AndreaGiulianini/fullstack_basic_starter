import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { setResponseStatus } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UserMenu } from '#components'

const { navigateTo, reloadNuxtApp } = vi.hoisted(() => ({ navigateTo: vi.fn(), reloadNuxtApp: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)
mockNuxtImport('reloadNuxtApp', () => reloadNuxtApp)

const logOut = async (status: number) => {
  registerEndpoint('/api/logout', {
    method: 'POST',
    handler: (event) => {
      setResponseStatus(event, status)
      return {}
    }
  })
  const wrapper = await mountSuspended(UserMenu)

  await wrapper.get('button').trigger('click')

  return wrapper
}

describe('UserMenu', () => {
  beforeEach(() => {
    useAuthStore().user = {
      id: '1',
      name: 'Ada',
      email: 'ada@example.com',
      email_verified_at: null,
      image: null,
      created_at: '2026-01-01T00:00:00.000000Z',
      updated_at: '2026-01-01T00:00:00.000000Z'
    }
  })

  afterEach(() => {
    vi.resetAllMocks()
    useAuthStore().$reset()
  })

  it('opens the home page after the logout', async () => {
    const wrapper = await logOut(204)

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/'))
    expect(wrapper.text()).toBe('LoginRegister')
  })

  it('tells that the logout has failed', async () => {
    const wrapper = await logOut(500)

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe('Something went wrong, try again'))
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('loads the page again when the session had already ended', async () => {
    await logOut(401)

    await vi.waitFor(() => expect(reloadNuxtApp).toHaveBeenCalledOnce())
  })
})
