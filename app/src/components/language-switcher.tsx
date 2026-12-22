'use client'

import { type Locale, useLocale, useTranslations } from 'next-intl'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

const LANGUAGES: Record<Locale, string> = {
  en: 'English',
  it: 'Italiano',
  es: 'Español',
  fr: 'Français'
}

/**
 * Opens an address like /it/login: the proxy remembers its language and leads
 * back to /login
 */
function changeLanguage(language: string) {
  const { pathname, search } = window.location
  window.location.assign(`/${language}${pathname}${search}`)
}

export function LanguageSwitcher() {
  const t = useTranslations('Header')
  const locale = useLocale()

  return (
    <NativeSelect
      name='language'
      aria-label={t('language')}
      value={locale}
      onChange={(event) => changeLanguage(event.target.value)}
    >
      {Object.entries(LANGUAGES).map(([language, name]) => (
        <NativeSelectOption key={language} value={language} lang={language}>
          {name}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
