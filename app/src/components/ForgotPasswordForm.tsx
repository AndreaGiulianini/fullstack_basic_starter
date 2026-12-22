import { useTranslation } from 'react-i18next'
import { FieldGroup } from '@/components/ui/field'
import { useAppForm } from '@/hooks/form'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function ForgotPasswordForm() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    defaultValues: { email: '' },
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async ({ value: { email } }) => {
        const { error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })
        return error && errorMessage(error)
      }
    }
  })

  return (
    <form.AppForm>
      <form.Form>
        <FieldGroup>
          <form.AppField name='email'>
            {(field) => <field.TextField label={t('Form.email')} type='email' autoComplete='email' required />}
          </form.AppField>
          <form.FormStatus success={t('ForgotPassword.sent')} />
          <form.SubmitButton>{t('ForgotPassword.submit')}</form.SubmitButton>
        </FieldGroup>
      </form.Form>
    </form.AppForm>
  )
}
