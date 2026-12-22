// Before rendering a page, asks the API who is signed in: the middleware and the header need to know.
// The browser finds the answer in the state of the store
export default defineNuxtPlugin({
  dependsOn: ['api'],

  async setup() {
    await useAuthStore().fetchUser()

    // The pages have the name of the user in them: no cache may keep them
    useResponseHeader('cache-control').value = 'private, no-store'
  }
})
