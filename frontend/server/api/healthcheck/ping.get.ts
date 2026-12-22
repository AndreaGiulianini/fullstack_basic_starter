interface HealthcheckResponse {
  success: boolean
  message: string
}

// The browser never reaches this route: Traefik sends /api to the API container.
// It serves the server render, which can call that container directly
export default defineEventHandler(
  (event): Promise<HealthcheckResponse> =>
    $fetch<HealthcheckResponse>('/api/healthcheck/ping', { baseURL: useRuntimeConfig(event).apiUrl })
)
