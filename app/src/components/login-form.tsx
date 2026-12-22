'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useActionState, useId, useState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { TextField } from '@/components/text-field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

/**
 * The page that asked for the login. The address may come from anyone, so it
 * only counts when it is a path of this site
 */
function requestedPage() {
  const redirect = new URLSearchParams(window.location.search).get('redirect')

  if (!redirect?.startsWith('/')) {
    return '/'
  }

  const { pathname, search } = new URL(window.location.origin + redirect)

  // Two slashes at the start would lead to another site
  return pathname.startsWith('//') ? '/' : pathname + search
}

export function LoginForm() {
  const t = useTranslations('Login')
  const tForm = useTranslations('Form')
  const errorMessage = useErrorMessage()
  const router = useRouter()
  const rememberMeId = useId()
  const [rememberMe, setRememberMe] = useState(false)

  const [state, login, isPending] = useActionState<FormResult & { email: string }, FormData>(
    async (_state, form) => {
      const email = String(form.get('email'))
      const password = String(form.get('password'))
      const { error } = await authClient.signIn.email({ email, password, rememberMe })

      if (error) {
        return { email, error: errorMessage(error, { INVALID_EMAIL_OR_PASSWORD: t('wrongCredentials') }) }
      }

      router.push(requestedPage())
      return { email: '' }
    },
    { email: '' }
  )

  return (
    <form action={login}>
      <FieldGroup>
        <TextField
          label={tForm('email')}
          name='email'
          type='email'
          autoComplete='email'
          defaultValue={state.email}
          required
        />
        <TextField label={tForm('password')} name='password' type='password' autoComplete='current-password' required />
        <Field orientation='horizontal'>
          <Checkbox id={rememberMeId} checked={rememberMe} onCheckedChange={setRememberMe} />
          <FieldLabel htmlFor={rememberMeId}>{t('rememberMe')}</FieldLabel>
        </Field>
        <FormStatus result={state} />
        <Button type='submit' disabled={isPending}>
          {t('submit')}
        </Button>
      </FieldGroup>
    </form>
  )
}
