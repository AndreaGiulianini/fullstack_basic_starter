import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthCard } from '@/components/AuthCard'
import { ForgotPasswordForm } from '@/components/ForgotPasswordForm'
import { pageHead } from '@/lib/utils'

export const Route = createFileRoute('/_guest/forgot-password')({
  head: ({ match }) => pageHead(match.context.i18n.t('ForgotPassword.title')),
  component: ForgotPasswordPage
})

function ForgotPasswordPage() {
  const { t } = useTranslation()

  return (
    <AuthCard
      title={t('ForgotPassword.title')}
      description={t('ForgotPassword.description')}
      footer={<Link to='/login'>{t('ForgotPassword.back')}</Link>}
    >
      <ForgotPasswordForm />
    </AuthCard>
  )
}
