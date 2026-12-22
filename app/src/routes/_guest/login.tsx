import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { AuthCard } from '@/components/AuthCard'
import { LoginForm } from '@/components/LoginForm'
import { internalPage, pageHead } from '@/lib/utils'

interface LoginSearch {
  /** The page that asked for the login */
  redirect?: string
}

export const Route = createFileRoute('/_guest/login')({
  validateSearch: ({ redirect }: Record<string, unknown>): LoginSearch => ({ redirect: internalPage(redirect) }),
  head: ({ match }) => pageHead(match.context.i18n.t('Login.title')),
  component: LoginPage
})

function LoginPage() {
  const { t } = useTranslation()
  const { redirect = '/' } = Route.useSearch()
  const router = useRouter()

  return (
    <AuthCard
      title={t('Login.title')}
      footer={
        <>
          <Link to='/forgot-password'>{t('Login.forgotPassword')}</Link>
          <p>
            {t('Login.noAccount')} <Link to='/register'>{t('Header.register')}</Link>
          </p>
        </>
      }
    >
      <LoginForm onSuccess={() => router.navigate({ href: redirect })} />
    </AuthCard>
  )
}
