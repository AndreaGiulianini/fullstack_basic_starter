'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { TextField } from '@/components/text-field'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function RegisterForm() {
  const t = useTranslations('Register')
  const tForm = useTranslations('Form')
  const errorMessage = useErrorMessage()
  const router = useRouter()

  const [state, register, isPending] = useActionState<FormResult & { name: string; email: string }, FormData>(
    async (_state, form) => {
      const name = String(form.get('name'))
      const email = String(form.get('email'))
      const password = String(form.get('password'))

      if (password !== form.get('confirmPassword')) {
        return { name, email, error: tForm('passwordMismatch') }
      }

      // The link in the confirmation email leads back to the profile
      const { error } = await authClient.signUp.email({ name, email, password, callbackURL: '/profile' })

      if (error) {
        const expected = {
          USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: t('emailTaken'),
          PASSWORD_TOO_LONG: tForm('passwordTooLong')
        }
        return { name, email, error: errorMessage(error, expected) }
      }

      // The new account is already signed in
      router.push('/')
      return { name: '', email: '' }
    },
    { name: '', email: '' }
  )

  return (
    <form action={register}>
      <FieldGroup>
        <TextField
          label={tForm('name')}
          name='name'
          autoComplete='name'
          pattern='.*\S.*'
          maxLength={100}
          defaultValue={state.name}
          required
        />
        <TextField
          label={tForm('email')}
          name='email'
          type='email'
          autoComplete='email'
          defaultValue={state.email}
          required
        />
        <TextField
          label={tForm('password')}
          name='password'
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
