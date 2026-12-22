export interface HealthResponse {
  status: 'ok'
}

export interface IdentityCountResponse {
  amount: number
}

export interface User {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
}
