import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'it', 'es', 'fr'],
  defaultLocale: 'en',
  // The addresses are the same in every language: a cookie remembers the one chosen, for a year
  localePrefix: 'never',
  localeCookie: { maxAge: 60 * 60 * 24 * 365 }
})
