export interface IdentityCount {
  amount: number
}

export async function fetchIdentityCount(amount: number): Promise<IdentityCount> {
  const response = await fetch('/api/identity-count', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount })
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch the identity count: ${response.status} ${response.statusText}`)
  }

  return response.json()
}
