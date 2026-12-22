import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { ApiStatus } from '@/components/api-status'
import { Counter } from '@/components/counter'
import { ErrorBoundary } from '@/components/error-boundary'

export default async function HomePage() {
  const t = await getTranslations('HomePage')

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center'>
      <h1 className='text-4xl font-bold sm:text-6xl'>
        {t.rich('title', {
          link: (chunks) => (
            <a className='text-primary hover:underline' href='https://nextjs.org'>
              {chunks}
            </a>
          )
        })}
      </h1>
      <Counter />
      <ErrorBoundary message={t('apiOffline')}>
        <Suspense fallback={<p className='text-sm text-muted-foreground'>{t('apiLoading')}</p>}>
          <ApiStatus />
        </Suspense>
      </ErrorBoundary>
    </main>
  )
}
