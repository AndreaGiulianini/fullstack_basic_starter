import { useTranslation } from 'react-i18next'
import { FieldGroup } from '@/components/ui/field'
import { useAppForm } from '@/hooks/form'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function LoginForm({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    defaultValues: { email: '', password: '', rememberMe: false },
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async ({ value }) => {
        const { error } = await authClient.signIn.email(value)
        return error && errorMessage(error, { INVALID_EMAIL_OR_PASSWORD: t('Login.wrongCredentials') })
      }
    },
    onSubmit: onSuccess
  })

  return (
    <form.AppForm>
      <form.Form>
        <FieldGroup>
          <form.AppField name='email'>
            {(field) => <field.TextField label={t('Form.email')} type='email' autoComplete='email' required />}
          </form.AppField>
          <form.AppField name='password'>
            {(field) => (
              <field.TextField label={t('Form.password')} type='password' autoComplete='current-password' required />
            )}
          </form.AppField>
          <form.AppField name='rememberMe'>
            {(field) => <field.CheckboxField label={t('Login.rememberMe')} />}
          </form.AppField>
          <form.FormStatus />
          <form.SubmitButton>{t('Login.submit')}</form.SubmitButton>
        </FieldGroup>
      </form.Form>
    </form.AppForm>
  )
}
