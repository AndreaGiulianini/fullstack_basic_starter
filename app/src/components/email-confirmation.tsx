'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

/**
 * Tells the users that they have not confirmed their address, or that the link
 * they opened is no longer valid, and sends the email again
 */
export function EmailConfirmation({ email, hasInvalidLink }: { email: string; hasInvalidLink: boolean }) {
  const t = useTranslations('Profile')
  const errorMessage = useErrorMessage()
  const router = useRouter()

  const [result, sendEmail, isPending] = useActionState<FormResult>(async () => {
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL: '/profile' })

    // Confirmed in the meantime, for example on the phone
    if (error?.code === 'EMAIL_ALREADY_VERIFIED') {
      router.refresh()
      return {}
    }

    return error ? { error: errorMessage(error) } : { success: t('resent') }
  }, {})

  return (
    <form action={sendEmail} className='flex flex-col items-start gap-3 rounded-md border bg-muted p-4'>
      <p>{t(hasInvalidLink ? 'invalidLink' : 'unconfirmed', { email })}</p>
      <FormStatus result={result} />
      <Button type='submit' variant='outline' size='sm' disabled={isPending}>
        {t('resend')}
      </Button>
    </form>
  )
}
