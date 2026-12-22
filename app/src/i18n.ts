import { createIsomorphicFn, createServerFn } from '@tanstack/react-start'
import { getCookie, getRequestHeader, setCookie } from '@tanstack/react-start/server'
import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/locales/en.json'
import es from '@/locales/es.json'
import fr from '@/locales/fr.json'
import it from '@/locales/it.json'

const LANGUAGE_COOKIE = 'language'
const ONE_YEAR = 60 * 60 * 24 * 365

export const LANGUAGES = {
  en: 'English',
  it: 'Italiano',
  es: 'Español',
  fr: 'Français'
}

/**
 * The languages of the visitor, from the favourite one. The server reads them
 * from the request, and the browser takes the one that the server wrote in `<html lang>`
 */
export const getPreferredLanguages = createIsomorphicFn()
  .server(() => {
    const accepted = getRequestHeader('accept-language') ?? ''
    return [getCookie(LANGUAGE_COOKIE) ?? '', ...accepted.split(',').map((language) => language.trim().slice(0, 2))]
  })
  .client(() => [document.documentElement.lang])

/**
 * Remembers the language, for the next pages that come from the server
 */
export const saveLanguage = createServerFn({ method: 'POST' })
  .validator((language: string) => language)
  .handler(({ data }) => setCookie(LANGUAGE_COOKIE, data, { path: '/', maxAge: ONE_YEAR, sameSite: 'lax' }))

/**
 * One instance per router, so requests rendered on the server never share a language
 */
export const makeI18n = (detect: () => string[] = () => []) => {
  const i18n = createInstance()
  i18n
    .use({ type: 'languageDetector', detect })
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: en },
        it: { translation: it },
        es: { translation: es },
        fr: { translation: fr }
      },
      supportedLngs: Object.keys(LANGUAGES),
      fallbackLng: 'en',
      initAsync: false,
      interpolation: { escapeValue: false }
    })
  return i18n
}
