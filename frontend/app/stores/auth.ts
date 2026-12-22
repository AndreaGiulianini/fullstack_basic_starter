export interface AuthState {
  /** Null for the guests */
  user: User | null
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null
  }),

  actions: {
    async fetchUser() {
      try {
        const { data } = await useNuxtApp().$api<UserResponse>('/api/user')
        this.user = data
      } catch (error) {
        // Any other error does not tell that the session has ended
        if ((error as { status?: number }).status === 401) {
          this.user = null
        }
      }
    },

    async register({ name, email, password }: { name: string; email: string; password: string }) {
      await useNuxtApp().$api('/api/register', {
        method: 'POST',
        body: { name, email, password, password_confirmation: password }
      })
      await this.fetchUser()
    },

    async login({ email, password, rememberMe }: { email: string; password: string; rememberMe: boolean }) {
      await useNuxtApp().$api('/api/login', { method: 'POST', body: { email, password, remember: rememberMe } })
      await this.fetchUser()
    },

    async logout() {
      await useNuxtApp().$api('/api/logout', { method: 'POST' })
      this.user = null
    },

    async sendResetLink(email: string) {
      await useNuxtApp().$api('/api/forgot-password', { method: 'POST', body: { email } })
    },

    async resetPassword({ token, email, password }: { token: string; email: string; password: string }) {
      await useNuxtApp().$api('/api/reset-password', {
        method: 'POST',
        body: { token, email, password, password_confirmation: password }
      })
    },

    async sendConfirmationLink() {
      await useNuxtApp().$api('/api/email/verification-notification', { method: 'POST' })
      // The address may be already confirmed, for example on the phone
      await this.fetchUser()
    },

    async updateProfile(profile: { name: string; image: string }) {
      const { data } = await useNuxtApp().$api<UserResponse>('/api/user', { method: 'PATCH', body: profile })
      this.user = data
    }
  }
})
