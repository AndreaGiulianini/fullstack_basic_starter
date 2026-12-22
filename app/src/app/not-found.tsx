import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

export default async function NotFound() {
  const t = await getTranslations('NotFound')

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
      <h1 className='text-2xl font-semibold'>{t('title')}</h1>
      <Link className='underline underline-offset-4' href='/'>
        {t('home')}
      </Link>
    </main>
  )
}
