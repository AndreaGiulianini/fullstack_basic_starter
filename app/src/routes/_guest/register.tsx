import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthCard } from '@/components/AuthCard'
import { RegisterForm } from '@/components/RegisterForm'
import { pageHead } from '@/lib/utils'

export const Route = createFileRoute('/_guest/register')({
  head: ({ match }) => pageHead(match.context.i18n.t('Register.title')),
  component: RegisterPage
})

function RegisterPage() {
  const { t } = useTranslation()
  const router = useRouter()

  return (
    <AuthCard
      title={t('Register.title')}
      footer={
        <p>
          {t('Register.hasAccount')} <Link to='/login'>{t('Header.login')}</Link>
        </p>
      }
    >
      {/* The new account is already signed in */}
      <RegisterForm onSuccess={() => router.navigate({ to: '/' })} />
    </AuthCard>
  )
}
