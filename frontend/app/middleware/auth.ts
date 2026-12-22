// For the pages that need an account: the guests log in first, and then come back
export default defineNuxtRouteMiddleware((to) => {
  if (!useAuthStore().user) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
