import type messages from './messages/en.json'
import type { routing } from './src/i18n/routing'

// Makes an unknown language, or a text that does not exist, a type error
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
