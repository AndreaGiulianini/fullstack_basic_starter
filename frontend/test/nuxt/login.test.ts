import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { setResponseStatus } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginPage from '~/pages/login.vue'

const { navigateTo } = vi.hoisted(() => ({ navigateTo: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)

const logIn = async (route = '/login') => {
  const wrapper = await mountSuspended(LoginPage, { route })

  await wrapper.get('[name=email]').setValue('ada@example.com')
  await wrapper.get('[name=password]').setValue('correct-horse')
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('login page', () => {
  registerEndpoint('/api/user', () => ({ data: { name: 'Ada' } }))

  afterEach(() => {
    navigateTo.mockReset()
    useAuthStore().$reset()
  })

  it.each([
    ['/login', '/', false],
    ['/login?redirect=/profile', '/profile', false],
    ['/login?redirect=/api/email/verify/1', '/api/email/verify/1', true],
    ['/login?redirect=//example.com', '/', false],
    ['/login?redirect=/.//example.com', '/', false],
    ['/login?redirect=https://example.com', '/', false]
  ])('after %s opens %s', async (route, page, external) => {
    registerEndpoint('/api/login', { method: 'POST', handler: () => ({ two_factor: false }) })

    await logIn(route)

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith(page, { external }))
    expect(useAuthStore().user?.name).toBe('Ada')
  })

  it.each([
    [422, 'Wrong email or password'],
    [429, 'Too many attempts: wait a minute and try again']
  ])('explains the status %i, and keeps the email', async (status, message) => {
    registerEndpoint('/api/login', {
      method: 'POST',
      handler: (event) => {
        setResponseStatus(event, status)
        return status === 422 ? { errors: { email: ['These credentials do not match our records.'] } } : {}
      }
    })

    const wrapper = await logIn()

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe(message))
    expect(wrapper.get<HTMLInputElement>('[name=email]').element.value).toBe('ada@example.com')
    expect(navigateTo).not.toHaveBeenCalled()
  })
})
