import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { ForgotPasswordForm } from '@/components/forgot-password-form'
import { GuestsOnly } from '@/components/guests-only'
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ForgotPassword')

  return { title: t('title') }
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations('ForgotPassword')

  return (
    <>
      <Suspense>
        <GuestsOnly />
      </Suspense>
      <CardHeader>
        <CardTitle>
          <h1>{t('title')}</h1>
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
      <CardFooter>
        <Link className='underline underline-offset-4' href='/login'>
          {t('back')}
        </Link>
      </CardFooter>
    </>
  )
}
