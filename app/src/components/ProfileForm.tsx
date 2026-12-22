import { useTranslation } from 'react-i18next'
import { FieldGroup } from '@/components/ui/field'
import { useAppForm } from '@/hooks/form'
import type { User } from '@/lib/auth.functions'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

interface ProfileFormProps {
  user: User
  /** Loads the user again */
  refresh: () => Promise<void>
}

export function ProfileForm({ user, refresh }: ProfileFormProps) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    defaultValues: { name: user.name, image: user.image ?? '' },
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async ({ value: { name, image } }) => {
        const { error } = await authClient.updateUser({ name, image: image || null })

        // The session has ended: without a user, the page leads to the login
        if (error?.status === 401) {
          await refresh()
        }

        return error && errorMessage(error)
      }
    },
    onSubmit: refresh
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
          <form.AppField name='image'>
            {(field) => (
              <field.TextField
                label={t('Profile.image')}
                type='url'
                pattern='https?://.+'
                maxLength={2048}
                placeholder='https://'
              />
            )}
          </form.AppField>
          <form.FormStatus success={t('Profile.saved')} />
          <form.SubmitButton>{t('Profile.submit')}</form.SubmitButton>
        </FieldGroup>
      </form.Form>
    </form.AppForm>
  )
}
