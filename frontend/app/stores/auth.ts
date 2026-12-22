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
        // On the server, useRequestFetch adds the cookie of the browser to the request
        this.user = await useRequestFetch()<User>('/api/users/me')
      } catch (error) {
        // Any other error does not tell that the session has ended
        if ((error as { status?: number }).status === 401) {
          this.user = null
        }
      }
    },

    async register({ name, email, password }: { name: string; email: string; password: string }) {
      // The link in the confirmation email leads back to the profile
      await authClient.signUp.email({ name, email, password, callbackURL: '/profile' })
      await this.fetchUser()
    },

    async login(credentials: { email: string; password: string; rememberMe: boolean }) {
      await authClient.signIn.email(credentials)
      await this.fetchUser()
    },

    async logout() {
      await authClient.signOut()
      this.user = null
    },

    async sendResetLink(email: string) {
      await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })
    },

    async resetPassword(token: string, newPassword: string) {
      await authClient.resetPassword({ token, newPassword })
      // The new password ends the sessions of its account, which may be the one signed in here
      await this.fetchUser()
    },

    async sendConfirmationLink(email: string) {
      try {
        await authClient.sendVerificationEmail({ email, callbackURL: '/profile' })
      } finally {
        // The address may be already confirmed, for example on the phone
        await this.fetchUser()
      }
    },

    async updateProfile({ name, image }: { name: string; image: string }) {
      await authClient.updateUser({ name, image: image || null })
      await this.fetchUser()
    }
  }
})
