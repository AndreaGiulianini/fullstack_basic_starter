import { type ErrorComponentProps, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const { t } = useTranslation()
  const router = useRouter()

  console.error('DefaultCatchBoundary Error:', error)

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
      <h1 className='text-2xl font-semibold'>{t('Error.title')}</h1>
      {/* Runs the loaders again, and leaves this page if they succeed */}
      <Button onClick={() => router.invalidate()}>{t('Error.retry')}</Button>
    </main>
  )
}
