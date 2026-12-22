import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/locales/en.json'

/**
 * One instance per router, so requests rendered on the server never share a language
 */
export const makeI18n = () => {
  const i18n = createInstance()
  i18n.use(initReactI18next).init({
    resources: { en: { translation: en } },
    lng: 'en',
    fallbackLng: 'en',
    initAsync: false,
    interpolation: { escapeValue: false }
  })
  return i18n
}
