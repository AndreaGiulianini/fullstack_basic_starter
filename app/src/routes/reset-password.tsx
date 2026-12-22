import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthCard } from '@/components/AuthCard'
import { ResetPasswordForm } from '@/components/ResetPasswordForm'
import { FieldError } from '@/components/ui/field'
import { pageHead } from '@/lib/utils'

interface ResetPasswordSearch {
  /** Comes from the link in the email. When the link has expired, there is an `error` instead */
  token?: string
}

export const Route = createFileRoute('/reset-password')({
  validateSearch: ({ token }: Record<string, unknown>): ResetPasswordSearch => ({
    token: typeof token === 'string' ? token : undefined
  }),
  head: ({ match }) => pageHead(match.context.i18n.t('ResetPassword.title')),
  component: ResetPasswordPage
})

function ResetPasswordPage() {
  const { t } = useTranslation()
  const { token } = Route.useSearch()
  const router = useRouter()

  // The new password ends the sessions of its account, which may be the one signed in here
  const refresh = () => router.invalidate()

  return (
    <AuthCard title={t('ResetPassword.title')} footer={<Link to='/login'>{t('ForgotPassword.back')}</Link>}>
      {token ? (
        <ResetPasswordForm token={token} onSuccess={refresh} />
      ) : (
        <FieldError>{t('ResetPassword.invalidLink')}</FieldError>
      )}
    </AuthCard>
  )
}
