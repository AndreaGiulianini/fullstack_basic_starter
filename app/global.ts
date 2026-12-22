import type messages from './messages/en.json'

// Makes the keys passed to useTranslations() and getTranslations() type-safe
declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof messages
  }
}
