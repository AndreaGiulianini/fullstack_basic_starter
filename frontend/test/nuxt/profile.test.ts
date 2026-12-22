import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfilePage from '~/pages/profile.vue'

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

const { reloadNuxtApp, sendVerificationEmail, updateUser } = vi.hoisted(() => ({
  reloadNuxtApp: vi.fn(),
  sendVerificationEmail: vi.fn(),
  updateUser: vi.fn()
}))
mockNuxtImport('authClient', () => ({ sendVerificationEmail, updateUser }))
mockNuxtImport('reloadNuxtApp', () => reloadNuxtApp)

const save = async (name: string) => {
  const wrapper = await mountSuspended(ProfilePage, { route: '/profile' })

  await wrapper.get('[name=name]').setValue(name)
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('profile page', () => {
  registerEndpoint('/api/users/me', () => ({ ...USER, name: 'Ada Lovelace' }))

  beforeEach(() => {
    useAuthStore().user = USER
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('saves the profile', async () => {
    const wrapper = await save('Ada Lovelace')

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Profile updated successfully'))
    expect(updateUser).toHaveBeenCalledWith({ name: 'Ada Lovelace', image: null })
    expect(useAuthStore().user?.name).toBe('Ada Lovelace')
  })

  it('keeps the changes when the API is unreachable', async () => {
    updateUser.mockRejectedValue(new TypeError('Failed to fetch'))

    const wrapper = await save('Ada Lovelace')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe('Something went wrong, try again'))
    expect(wrapper.get<HTMLInputElement>('[name=name]').element.value).toBe('Ada Lovelace')
    expect(reloadNuxtApp).not.toHaveBeenCalled()
  })

  it('loads the page again when the session has ended', async () => {
    updateUser.mockRejectedValue({ status: 401 })

    await save('Ada Lovelace')

    await vi.waitFor(() => expect(reloadNuxtApp).toHaveBeenCalledOnce())
  })

  it('sends the confirmation email again after a link that is no longer valid', async () => {
    useAuthStore().user = { ...USER, emailVerified: false }
    // Confirmed in the meantime
    sendVerificationEmail.mockRejectedValue({ status: 400, error: { code: 'EMAIL_ALREADY_VERIFIED' } })
    const wrapper = await mountSuspended(ProfilePage, { route: '/profile?error=TOKEN_EXPIRED' })
    expect(wrapper.text()).toContain('The link to confirm ada@example.com is no longer valid.')

    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.text()).not.toContain('ada@example.com'))
  })
})
