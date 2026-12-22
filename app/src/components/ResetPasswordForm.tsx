import { useTranslation } from 'react-i18next'
import { FieldGroup } from '@/components/ui/field'
import { useAppForm } from '@/hooks/form'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function ResetPasswordForm({ token, onSuccess }: { token: string; onSuccess: () => Promise<void> }) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    defaultValues: { newPassword: '', confirmPassword: '' },
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async ({ value: { newPassword } }) => {
        const { error } = await authClient.resetPassword({ token, newPassword })
        const expected = {
          INVALID_TOKEN: t('ResetPassword.invalidLink'),
          PASSWORD_TOO_LONG: t('Form.passwordTooLong')
        }
        return error && errorMessage(error, expected)
      }
    },
    onSubmit: onSuccess
  })

  return (
    <form.AppForm>
      <form.Form>
        <FieldGroup>
          <form.AppField name='newPassword'>
            {(field) => (
              <field.TextField
                label={t('ResetPassword.newPassword')}
                type='password'
                autoComplete='new-password'
                minLength={8}
                required
              />
            )}
          </form.AppField>
          <form.AppField
            name='confirmPassword'
            validators={{
              onSubmit: ({ value, fieldApi }) =>
                value === fieldApi.form.getFieldValue('newPassword') ? undefined : t('Form.passwordMismatch')
            }}
          >
            {(field) => (
              <field.TextField label={t('Form.confirmPassword')} type='password' autoComplete='new-password' required />
            )}
          </form.AppField>
          <form.FormStatus success={t('ResetPassword.changed')} />
          <form.SubmitButton>{t('ResetPassword.submit')}</form.SubmitButton>
        </FieldGroup>
      </form.Form>
    </form.AppForm>
  )
}
