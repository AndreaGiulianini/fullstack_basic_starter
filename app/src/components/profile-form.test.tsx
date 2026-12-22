import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { ProfileForm } from './profile-form'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))

const USER = { id: '1', name: 'Ada', email: 'ada@example.com', emailVerified: true, image: null }

const save = (name: string) => {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: name } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
}

describe('ProfileForm', () => {
  beforeEach(() => {
    renderWithProviders(<ProfileForm user={USER} />)
  })

  afterEach(() => {
    cleanup()
    refresh.mockClear()
    vi.unstubAllGlobals()
  })

  it('saves the profile', async () => {
    const fetch = vi.fn(async (..._request: Parameters<typeof window.fetch>) => Response.json({ status: true }))
    vi.stubGlobal('fetch', fetch)

    save('Ada Lovelace')

    expect(await screen.findByText('Profile updated successfully')).toBeDefined()
    expect(fetch.mock.calls[0][1]?.body).toBe(JSON.stringify({ name: 'Ada Lovelace', image: null }))
    expect(refresh).toHaveBeenCalledOnce()
  })

  it('keeps the changes when the API is unreachable', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })

    save('Ada Lovelace')

    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong, try again')
    expect(screen.getByLabelText<HTMLInputElement>('Name').value).toBe('Ada Lovelace')
    expect(refresh).not.toHaveBeenCalled()
  })

  it('refreshes the page when the session has ended', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 401 }))

    save('Ada Lovelace')

    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce())
  })
})
