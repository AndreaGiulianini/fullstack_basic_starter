import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'

// Serves /login from [locale]/login, in the language of the cookie or else of the browser
export default createMiddleware(routing)

export const config = {
  // Every address but the files: for a file that does not exist, Next.js shows its own 404 page
  matcher: '/((?!_next|.*\\..*).*)'
}
