import { useTranslation } from 'react-i18next'
import { FieldGroup } from '@/components/ui/field'
import { useAppForm } from '@/hooks/form'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function RegisterForm({ onSuccess }: { onSuccess: () => Promise<void> }) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async ({ value: { name, email, password } }) => {
        // The link in the confirmation email leads back to the profile
        const { error } = await authClient.signUp.email({ name, email, password, callbackURL: '/profile' })
        const expected = {
          USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: t('Register.emailTaken'),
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
          <form.AppField name='name'>
            {(field) => (
              <field.TextField label={t('Form.name')} autoComplete='name' pattern='.*\S.*' maxLength={100} required />
            )}
          </form.AppField>
          <form.AppField name='email'>
            {(field) => <field.TextField label={t('Form.email')} type='email' autoComplete='email' required />}
          </form.AppField>
          <form.AppField name='password'>
            {(field) => (
              <field.TextField
                label={t('Form.password')}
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
                value === fieldApi.form.getFieldValue('password') ? undefined : t('Form.passwordMismatch')
            }}
          >
            {(field) => (
              <field.TextField label={t('Form.confirmPassword')} type='password' autoComplete='new-password' required />
            )}
          </form.AppField>
          <form.FormStatus />
          <form.SubmitButton>{t('Register.submit')}</form.SubmitButton>
        </FieldGroup>
      </form.Form>
    </form.AppForm>
  )
}
