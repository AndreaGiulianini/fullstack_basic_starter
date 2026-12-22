import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { EmailConfirmation } from '@/components/email-confirmation'
import { ProfileForm } from '@/components/profile-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { getUser } from '@/lib/api'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Profile')

  return { title: t('title') }
}

// The link in the confirmation email leads here. When it has expired, the address has an error
async function Profile({ searchParams }: Pick<PageProps<'/[locale]/profile'>, 'searchParams'>) {
  const [user, { error }] = await Promise.all([getUser(), searchParams])

  if (!user) {
    redirect('/login?redirect=/profile')
  }

  return (
    <>
      {!user.emailVerified && <EmailConfirmation email={user.email} hasInvalidLink={error !== undefined} />}
      <ProfileForm user={user} />
    </>
  )
}

export default async function ProfilePage({ searchParams }: PageProps<'/[locale]/profile'>) {
  const [t, tForm] = await Promise.all([getTranslations('Profile'), getTranslations('Form')])

  return (
    <main className='flex flex-1 items-center justify-center p-4'>
      <Card className='w-full max-w-lg'>
        <CardHeader>
          <CardTitle>
            <h1>{t('title')}</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className='gap-6'>
          <Suspense fallback={<Spinner aria-label={tForm('loading')} />}>
            <Profile searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  )
}
