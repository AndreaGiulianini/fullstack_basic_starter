import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { GuestsOnly } from '@/components/guests-only'
import { LoginForm } from '@/components/login-form'
import { CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Login')

  return { title: t('title') }
}

export default async function LoginPage() {
  const [t, tHeader] = await Promise.all([getTranslations('Login'), getTranslations('Header')])

  return (
    <>
      <Suspense>
        <GuestsOnly />
      </Suspense>
      <CardHeader>
        <CardTitle>
          <h1>{t('title')}</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
      <CardFooter className='flex-col items-start gap-2'>
        <Link className='underline underline-offset-4' href='/forgot-password'>
          {t('forgotPassword')}
        </Link>
        <p>
          {t('noAccount')}{' '}
          <Link className='underline underline-offset-4' href='/register'>
            {tHeader('register')}
          </Link>
        </p>
      </CardFooter>
    </>
  )
}
