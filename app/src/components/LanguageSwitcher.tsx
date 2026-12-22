import { useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { LANGUAGES, saveLanguage } from '@/i18n'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const router = useRouter()

  const changeLanguage = async (language: string) => {
    await Promise.all([i18n.changeLanguage(language), saveLanguage({ data: language })])
    // The title of the page is not a component: it changes when the route loads again
    await router.invalidate()
  }

  return (
    <NativeSelect
      name='language'
      aria-label={t('Header.language')}
      value={i18n.language}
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
