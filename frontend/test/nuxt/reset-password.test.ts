import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { setResponseStatus } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ResetPasswordPage from '~/pages/reset-password.vue'

const { resetPassword } = vi.hoisted(() => ({ resetPassword: vi.fn() }))
mockNuxtImport('authClient', () => ({ resetPassword }))

const savePassword = async () => {
  const wrapper = await mountSuspended(ResetPasswordPage, { route: '/reset-password?token=token' })

  await wrapper.get('[name=password]').setValue('correct-horse')
  await wrapper.get('[name=confirm-password]').setValue('correct-horse')
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('reset password page', () => {
  // The new password has ended the session
  registerEndpoint('/api/users/me', (event) => {
    setResponseStatus(event, 401)
    return {}
  })

  afterEach(() => {
    vi.resetAllMocks()
    useAuthStore().$reset()
  })

  it('changes the password, and finds that the session has ended', async () => {
    useAuthStore().user = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

    const wrapper = await savePassword()

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Your password has been changed.'))
    expect(resetPassword).toHaveBeenCalledWith({ token: 'token', newPassword: 'correct-horse' })
    expect(useAuthStore().user).toBeNull()
  })

  it.each([
    ['INVALID_TOKEN', 'This link has expired or was already used: ask for a new one.'],
    ['PASSWORD_TOO_LONG', 'The password can have up to 100 characters']
  ])('explains the error %s', async (code, message) => {
    resetPassword.mockRejectedValue({ status: 400, error: { code } })

    const wrapper = await savePassword()

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toBe(message))
  })
})
