import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export function NotFound() {
  const { t } = useTranslation()

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
      <h1 className='text-2xl font-semibold'>{t('NotFound.title')}</h1>
      <Link className='underline underline-offset-4' to='/'>
        {t('NotFound.home')}
      </Link>
    </main>
  )
}
