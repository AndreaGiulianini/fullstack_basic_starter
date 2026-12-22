import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RegisterPage from '~/pages/register.vue'

const { navigateTo, signUp } = vi.hoisted(() => ({ navigateTo: vi.fn(), signUp: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)
mockNuxtImport('authClient', () => ({ signUp: { email: signUp } }))

const register = async (confirmPassword: string) => {
  const wrapper = await mountSuspended(RegisterPage, { route: '/register' })

  await wrapper.get('[name=name]').setValue('Ada')
  await wrapper.get('[name=email]').setValue('ada@example.com')
  await wrapper.get('[name=password]').setValue('correct-horse')
  await wrapper.get('[name=confirm-password]').setValue(confirmPassword)
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('register page', () => {
  registerEndpoint('/api/users/me', () => ({ name: 'Ada' }))

  afterEach(() => {
    vi.resetAllMocks()
    useAuthStore().$reset()
  })

  it('opens the home page with the new account', async () => {
    await register('correct-horse')

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/'))
    expect(useAuthStore().user?.name).toBe('Ada')
  })

  it('does not send two different passwords', async () => {
    const wrapper = await register('other-horse')

    expect(wrapper.get('[role=alert]').text()).toBe('Passwords do not match')
    expect(signUp).not.toHaveBeenCalled()
  })

  it.each([
    [422, 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', 'This email address already has an account'],
    [400, 'PASSWORD_TOO_LONG', 'The password can have up to 100 characters'],
    [400, 'INVALID_EMAIL', 'Check the data you entered and try again']
  ])('explains the error %i %s', async (status, code, message) => {
    signUp.mockRejectedValue({ status, error: { code } })

    const wrapper = await register('correct-horse')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe(message))
    expect(navigateTo).not.toHaveBeenCalled()
  })
})
