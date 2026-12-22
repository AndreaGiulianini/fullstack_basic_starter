import { cookies } from 'next/headers'
import { cache } from 'react'
import 'server-only'

export interface Health {
  status: 'ok'
}

export interface User {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
}

// Calls from the server need the full address of the API, which the browser
// reaches on the same origin as the pages
export async function getHealth(): Promise<Health> {
  const response = await fetch(`${process.env.API_URL}/api/health`)

  if (!response.ok) {
    throw new Error(`Failed to fetch the API health: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

// The signed-in user, or null: the API reads the session from the cookie of the
// browser. React's cache makes it one request for all the components of a page
export const getUser = cache(async (): Promise<User | null> => {
  const response = await fetch(`${process.env.API_URL}/api/users/me`, {
    headers: { cookie: String(await cookies()) }
  })

  if (response.status === 401) {
    return null
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch the user: ${response.status} ${response.statusText}`)
  }

  return response.json()
})
