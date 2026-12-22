import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { ResetPasswordForm } from '@/components/reset-password-form'
import { CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldError } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ResetPassword')

  return { title: t('title') }
}

// The link in the email leads here, with a token. When it has expired there is an error instead
async function ResetPassword({ searchParams }: Pick<PageProps<'/[locale]/reset-password'>, 'searchParams'>) {
  const [t, { token }] = await Promise.all([getTranslations('ResetPassword'), searchParams])

  return typeof token === 'string' ? <ResetPasswordForm token={token} /> : <FieldError>{t('invalidLink')}</FieldError>
}

export default async function ResetPasswordPage({ searchParams }: PageProps<'/[locale]/reset-password'>) {
  const [t, tForgotPassword, tForm] = await Promise.all([
    getTranslations('ResetPassword'),
    getTranslations('ForgotPassword'),
    getTranslations('Form')
  ])

  return (
    <>
      <CardHeader>
        <CardTitle>
          <h1>{t('title')}</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Spinner aria-label={tForm('loading')} />}>
          <ResetPassword searchParams={searchParams} />
        </Suspense>
      </CardContent>
      <CardFooter>
        <Link className='underline underline-offset-4' href='/login'>
          {tForgotPassword('back')}
        </Link>
      </CardFooter>
    </>
  )
}
