import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody, setResponseStatus } from 'h3'
import { describe, expect, it, vi } from 'vitest'
import ResetPasswordPage from '~/pages/reset-password.vue'

const savePassword = async () => {
  const wrapper = await mountSuspended(ResetPasswordPage, {
    route: '/reset-password?token=token&email=ada@example.com'
  })

  await wrapper.get('[name=password]').setValue('correct-horse')
  await wrapper.get('[name=confirm-password]').setValue('correct-horse')
  await wrapper.get('form').trigger('submit')

  return wrapper
}

describe('reset password page', () => {
  it('changes the password', async () => {
    const received = vi.fn()
    registerEndpoint('/api/reset-password', {
      method: 'POST',
      handler: async (event) => {
        received(await readBody(event))
        return {}
      }
    })

    const wrapper = await savePassword()

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Your password has been changed.'))
    expect(received).toHaveBeenCalledWith({
      token: 'token',
      email: 'ada@example.com',
      password: 'correct-horse',
      password_confirmation: 'correct-horse'
    })
  })

  it.each([
    ['email', /has expired or was already used/],
    ['password', /stronger password/]
  ])('explains why the API refuses the %s', async (field, message) => {
    registerEndpoint('/api/reset-password', {
      method: 'POST',
      handler: (event) => {
        setResponseStatus(event, 422)
        return { errors: { [field]: ['The reason, in English.'] } }
      }
    })

    const wrapper = await savePassword()

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toMatch(message))
  })
})
