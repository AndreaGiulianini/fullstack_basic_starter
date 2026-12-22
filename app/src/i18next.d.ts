import 'i18next'
import type en from '@/locales/en.json'

// Makes the keys passed to t() type-safe
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}
