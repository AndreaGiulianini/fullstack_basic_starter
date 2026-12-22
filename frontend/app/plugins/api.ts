import { appendResponseHeader } from 'h3'

// $api calls Laravel, and takes care of what its sessions need
export default defineNuxtPlugin({
  name: 'api',

  setup() {
    // The request of the browser, during the server render
    const event = useRequestEvent()

    const api = $fetch.create({
      // The server render passes on who the browser is and how it came, which decides if the cookies are Secure.
      // The origin tells Sanctum that the request comes from the frontend
      headers: event && {
        ...useRequestHeaders(['cookie', 'user-agent', 'x-forwarded-for', 'x-forwarded-proto']),
        origin: useRequestURL().origin
      },

      onRequest({ options }) {
        // Browsers tell Laravel where a request comes from only over HTTPS and on localhost.
        // Elsewhere it wants the token that it leaves in a cookie
        const token = import.meta.client && document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1]

        if (token) {
          options.headers.set('X-XSRF-TOKEN', decodeURIComponent(token))
        }
      },

      onResponse({ response }) {
        // Laravel renews the cookies at every request: the browser gets them with the page
        if (event) {
          for (const cookie of response.headers.getSetCookie()) {
            appendResponseHeader(event, 'set-cookie', cookie)
          }
        }
      }
    })

    return { provide: { api } }
  }
})
