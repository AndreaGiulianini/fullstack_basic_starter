'use client'

import { catchError, type ErrorInfo } from 'next/error'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'

function ErrorMessage({ message, retry }: { message: string; retry: () => void }) {
  const t = useTranslations('Error')

  return (
    <div role='alert' className='flex items-center gap-2 text-sm text-destructive'>
      {message}
      <Button variant='outline' size='sm' onClick={() => retry()}>
        {t('retry')}
      </Button>
    </div>
  )
}

// Goes around a part of the page: when that part fails, the rest stays
export const ErrorBoundary = catchError(({ message }: { message: string }, { retry }: ErrorInfo) => (
  <ErrorMessage message={message} retry={retry} />
))
