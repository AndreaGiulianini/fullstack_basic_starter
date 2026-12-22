import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { getHeader, readBody, setResponseStatus } from 'h3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfilePage from '~/pages/profile.vue'

const USER = {
  id: '1',
  name: 'Ada',
  email: 'ada@example.com',
  email_verified_at: '2026-01-01T00:00:00.000000Z',
  image: null,
  created_at: '2026-01-01T00:00:00.000000Z',
  updated_at: '2026-01-01T00:00:00.000000Z'
}

const { reloadNuxtApp } = vi.hoisted(() => ({ reloadNuxtApp: vi.fn() }))
mockNuxtImport('reloadNuxtApp', () => reloadNuxtApp)

const save = async (name: string) => {
  const wrapper = await mountSuspended(ProfilePage, { route: '/profile' })

  await wrapper.get('[name=name]').setValue(name)
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('profile page', () => {
  beforeEach(() => {
    useAuthStore().user = USER
  })

  afterEach(() => {
    reloadNuxtApp.mockReset()
  })

  it('saves the profile, with the token of the session', async () => {
    // biome-ignore lint/suspicious/noDocumentCookie: happy-dom has no Cookie Store API
    document.cookie = 'XSRF-TOKEN=token%3D'
    registerEndpoint('/api/user', {
      method: 'PATCH',
      handler: async (event) => {
        setResponseStatus(event, getHeader(event, 'x-xsrf-token') === 'token=' ? 200 : 419)
        return { data: { ...USER, ...(await readBody(event)) } }
      }
    })

    const wrapper = await save('Ada Lovelace')

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Profile updated successfully'))
    expect(useAuthStore().user?.name).toBe('Ada Lovelace')
  })

  it('keeps the changes when the API fails', async () => {
    registerEndpoint('/api/user', {
      method: 'PATCH',
      handler: () => {
        throw createError({ status: 500 })
      }
    })

    const wrapper = await save('Ada Lovelace')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe('Something went wrong, try again'))
    expect(wrapper.get<HTMLInputElement>('[name=name]').element.value).toBe('Ada Lovelace')
    expect(reloadNuxtApp).not.toHaveBeenCalled()
  })

  it('loads the page again when the session has ended', async () => {
    registerEndpoint('/api/user', {
      method: 'PATCH',
      handler: () => {
        throw createError({ status: 401 })
      }
    })

    await save('Ada Lovelace')

    await vi.waitFor(() => expect(reloadNuxtApp).toHaveBeenCalledOnce())
  })

  it('sends the confirmation email again after a link that is no longer valid', async () => {
    useAuthStore().user = { ...USER, email_verified_at: null }
    registerEndpoint('/api/email/verification-notification', { method: 'POST', handler: () => ({}) })
    // Confirmed in the meantime
    registerEndpoint('/api/user', { method: 'GET', handler: () => ({ data: USER }) })
    const wrapper = await mountSuspended(ProfilePage, { route: '/profile?error=INVALID_LINK' })
    expect(wrapper.text()).toContain('The link to confirm ada@example.com is no longer valid.')

    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.text()).not.toContain('ada@example.com'))
  })
})
