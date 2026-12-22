import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { GuestsOnly } from '@/components/guests-only'
import { RegisterForm } from '@/components/register-form'
import { CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Register')

  return { title: t('title') }
}

export default async function RegisterPage() {
  const [t, tHeader] = await Promise.all([getTranslations('Register'), getTranslations('Header')])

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
        <RegisterForm />
      </CardContent>
      <CardFooter>
        <p>
          {t('hasAccount')}{' '}
          <Link className='underline underline-offset-4' href='/login'>
            {tHeader('login')}
          </Link>
        </p>
      </CardFooter>
    </>
  )
}
