import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'

export interface User {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
}

/**
 * The signed-in user, or null: the API reads the session from the cookie of the
 * browser. Without an answer from the API, the visitor is simply a guest
 */
export const getUser = createServerFn({ method: 'GET' }).handler(async (): Promise<User | null> => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/users/me`, {
      headers: { cookie: getRequestHeader('cookie') ?? '' }
    })
    return response.ok ? await response.json() : null
  } catch (error) {
    console.error('Failed to fetch the user:', error)
    return null
  }
})
