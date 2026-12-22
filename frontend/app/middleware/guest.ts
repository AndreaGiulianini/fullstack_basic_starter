// For the pages of the guests: the others go to the home page
export default defineNuxtRouteMiddleware(() => {
  if (useAuthStore().user) {
    return navigateTo('/')
  }
})
