'use client'

import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { TextField } from '@/components/text-field'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function ForgotPasswordForm() {
  const t = useTranslations('ForgotPassword')
  const tForm = useTranslations('Form')
  const errorMessage = useErrorMessage()

  const [state, sendLink, isPending] = useActionState<FormResult & { email: string }, FormData>(
    async (_state, form) => {
      const email = String(form.get('email'))
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })

      return error ? { email, error: errorMessage(error) } : { email, success: t('sent') }
    },
    { email: '' }
  )

  return (
    <form action={sendLink}>
      <FieldGroup>
        <TextField
          label={tForm('email')}
          name='email'
          type='email'
          autoComplete='email'
          defaultValue={state.email}
          required
        />
        <FormStatus result={state} />
        <Button type='submit' disabled={isPending}>
          {t('submit')}
        </Button>
      </FieldGroup>
    </form>
  )
}
