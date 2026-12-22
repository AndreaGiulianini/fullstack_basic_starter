import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LoginPage from '~/pages/login.vue'

const { navigateTo, signIn } = vi.hoisted(() => ({ navigateTo: vi.fn(), signIn: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)
mockNuxtImport('authClient', () => ({ signIn: { email: signIn } }))

const logIn = async (route = '/login') => {
  const wrapper = await mountSuspended(LoginPage, { route })

  await wrapper.get('[name=email]').setValue('ada@example.com')
  await wrapper.get('[name=password]').setValue('correct-horse')
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('login page', () => {
  registerEndpoint('/api/users/me', () => ({ name: 'Ada' }))

  afterEach(() => {
    vi.resetAllMocks()
    useAuthStore().$reset()
  })

  it.each([
    ['/login', '/'],
    ['/login?redirect=/profile', '/profile'],
    ['/login?redirect=//example.com', '/'],
    ['/login?redirect=/.//example.com', '/'],
    ['/login?redirect=https://example.com', '/']
  ])('after %s opens %s', async (route, page) => {
    await logIn(route)

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith(page))
    expect(signIn).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'correct-horse', rememberMe: false })
    expect(useAuthStore().user?.name).toBe('Ada')
  })

  it.each([
    [{ status: 401, error: { code: 'INVALID_EMAIL_OR_PASSWORD' } }, 'Wrong email or password'],
    [{ status: 429 }, 'Too many attempts: wait a minute and try again']
  ])('explains the error %o, and keeps the email', async (error, message) => {
    signIn.mockRejectedValue(error)

    const wrapper = await logIn()

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe(message))
    expect(wrapper.get<HTMLInputElement>('[name=email]').element.value).toBe('ada@example.com')
    expect(navigateTo).not.toHaveBeenCalled()
  })
})
