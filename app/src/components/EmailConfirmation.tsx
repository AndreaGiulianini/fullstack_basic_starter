import { useTranslation } from 'react-i18next'
import { useAppForm } from '@/hooks/form'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

interface EmailConfirmationProps {
  email: string
  /** The visitor comes from a link that is no longer valid */
  hasInvalidLink: boolean
  /** Loads the user again */
  refresh: () => Promise<void>
}

/**
 * Tells the users that they have not confirmed their address, and sends the
 * email again
 */
export function EmailConfirmation({ email, hasInvalidLink, refresh }: EmailConfirmationProps) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()

  const form = useAppForm({
    canSubmitWhenInvalid: true,
    validators: {
      onSubmitAsync: async () => {
        const { error } = await authClient.sendVerificationEmail({ email, callbackURL: '/profile' })

        // Confirmed in the meantime, for example on the phone
        if (error?.code === 'EMAIL_ALREADY_VERIFIED') {
          await refresh()
          return
        }

        return error && errorMessage(error)
      }
    }
  })

  return (
    <form.AppForm>
      <form.Form className='flex flex-col items-start gap-3 rounded-md border bg-muted p-4'>
        <p>{t(hasInvalidLink ? 'Profile.invalidLink' : 'Profile.unconfirmed', { email })}</p>
        <form.FormStatus success={t('Profile.resent')} />
        <form.SubmitButton>{t('Profile.resend')}</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  )
}
