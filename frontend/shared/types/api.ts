export interface HealthResponse {
  status: 'up' | 'down'
}

export interface IdentityCountResponse {
  amount: number
}

export interface User {
  id: string
  name: string
  email: string
  email_verified_at: string | null
  image: string | null
  created_at: string
  updated_at: string
}

export interface UserResponse {
  data: User
}
