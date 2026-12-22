import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EmailConfirmation } from '@/components/EmailConfirmation'
import { ProfileForm } from '@/components/ProfileForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { pageHead } from '@/lib/utils'

interface ProfileSearch {
  /** Comes from the link in the confirmation email, when it is no longer valid */
  error?: string
}

export const Route = createFileRoute('/_authed/profile')({
  validateSearch: ({ error }: Record<string, unknown>): ProfileSearch => ({
    error: typeof error === 'string' ? error : undefined
  }),
  head: ({ match }) => pageHead(match.context.i18n.t('Profile.title')),
  component: ProfilePage
})

function ProfilePage() {
  const { t } = useTranslation()
  const { user } = Route.useRouteContext()
  const { error } = Route.useSearch()
  const router = useRouter()

  // Loads the user again, which updates the header too
  const refresh = () => router.invalidate()

  return (
    <main className='flex flex-1 items-center justify-center p-4'>
      <Card className='w-full max-w-lg'>
        <CardHeader>
          <CardTitle>
            <h1>{t('Profile.title')}</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className='gap-6'>
          {!user.emailVerified && (
            <EmailConfirmation email={user.email} hasInvalidLink={Boolean(error)} refresh={refresh} />
          )}
          <ProfileForm user={user} refresh={refresh} />
        </CardContent>
      </Card>
    </main>
  )
}
