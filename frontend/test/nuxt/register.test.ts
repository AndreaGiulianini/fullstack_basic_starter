import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody, setResponseStatus } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RegisterPage from '~/pages/register.vue'

const { navigateTo } = vi.hoisted(() => ({ navigateTo: vi.fn() }))
mockNuxtImport('navigateTo', () => navigateTo)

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
  registerEndpoint('/api/user', () => ({ data: { name: 'Ada' } }))

  afterEach(() => {
    navigateTo.mockReset()
    useAuthStore().$reset()
  })

  it('opens the home page with the new account', async () => {
    const received = vi.fn()
    registerEndpoint('/api/register', {
      method: 'POST',
      handler: async (event) => {
        received(await readBody(event))
        return {}
      }
    })

    await register('correct-horse')

    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/'))
    expect(received).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'correct-horse',
      password_confirmation: 'correct-horse'
    })
    expect(useAuthStore().user?.name).toBe('Ada')
  })

  it('does not send two different passwords', async () => {
    const received = vi.fn()
    registerEndpoint('/api/register', { method: 'POST', handler: received })

    const wrapper = await register('other-horse')

    expect(wrapper.get('[role=alert]').text()).toBe('Passwords do not match')
    expect(received).not.toHaveBeenCalled()
  })

  it.each([
    ['email', /is not valid or already has an account/],
    ['password', /stronger password/],
    ['name', /Check the data/]
  ])('explains why the API refuses the %s', async (field, message) => {
    registerEndpoint('/api/register', {
      method: 'POST',
      handler: (event) => {
        setResponseStatus(event, 422)
        return { errors: { [field]: ['The reason, in English.'] } }
      }
    })

    const wrapper = await register('correct-horse')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toMatch(message))
    expect(navigateTo).not.toHaveBeenCalled()
  })
})
