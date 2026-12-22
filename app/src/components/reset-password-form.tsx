'use client'

import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { TextField } from '@/components/text-field'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations('ResetPassword')
  const tForm = useTranslations('Form')
  const errorMessage = useErrorMessage()
  const { refetch } = authClient.useSession()

  const [state, resetPassword, isPending] = useActionState<FormResult, FormData>(async (_state, form) => {
    const newPassword = String(form.get('newPassword'))

    if (newPassword !== form.get('confirmPassword')) {
      return { error: tForm('passwordMismatch') }
    }

    const { error } = await authClient.resetPassword({ token, newPassword })

    if (error) {
      const expected = { INVALID_TOKEN: t('invalidLink'), PASSWORD_TOO_LONG: tForm('passwordTooLong') }
      return { error: errorMessage(error, expected) }
    }

    // The new password ends the sessions of its account, which may be the one signed in here
    await refetch()
    return { success: t('changed') }
  }, {})

  return (
    <form action={resetPassword}>
      <FieldGroup>
        <TextField
          label={t('newPassword')}
          name='newPassword'
          type='password'
          autoComplete='new-password'
          minLength={8}
          required
        />
        <TextField
          label={tForm('confirmPassword')}
          name='confirmPassword'
          type='password'
          autoComplete='new-password'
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
