import 'server-only'

export interface Health {
  status: 'ok'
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
