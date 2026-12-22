import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { LoginForm } from './login-form'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

const email = () => screen.getByLabelText<HTMLInputElement>('Email')
const logIn = () => {
  fireEvent.change(email(), { target: { value: 'ada@example.com' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } })
  fireEvent.click(screen.getByRole('button', { name: 'Login' }))
}

describe('LoginForm', () => {
  beforeEach(() => {
    renderWithProviders(<LoginForm />)
  })

  afterEach(() => {
    cleanup()
    push.mockClear()
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it.each([
    ['', '/'],
    ['?redirect=/profile', '/profile'],
    ['?redirect=//example.com', '/'],
    ['?redirect=/.//example.com', '/'],
    ['?redirect=https://example.com', '/']
  ])('after /login%s opens %s', async (search, page) => {
    vi.stubGlobal('fetch', async () => Response.json({ token: 'token' }))
    window.history.replaceState(null, '', `/login${search}`)

    logIn()

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith(page))
  })

  it('tells that the password is wrong, and keeps the email', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ code: 'INVALID_EMAIL_OR_PASSWORD' }, { status: 401 }))

    logIn()

    expect((await screen.findByRole('alert')).textContent).toBe('Wrong email or password')
    expect(email().value).toBe('ada@example.com')
    expect(push).not.toHaveBeenCalled()
  })

  it('tells that the attempts were too many', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 429 }))

    logIn()

    expect((await screen.findByRole('alert')).textContent).toBe('Too many attempts: wait a minute and try again')
  })
})
