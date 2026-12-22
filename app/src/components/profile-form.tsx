'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useActionState } from 'react'
import { type FormResult, FormStatus } from '@/components/form-status'
import { TextField } from '@/components/text-field'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import type { User } from '@/lib/api'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

export function ProfileForm({ user }: { user: User }) {
  const t = useTranslations('Profile')
  const tForm = useTranslations('Form')
  const errorMessage = useErrorMessage()
  const router = useRouter()
  const { refetch } = authClient.useSession()

  const [state, save, isPending] = useActionState<FormResult & Pick<User, 'name' | 'image'>, FormData>(
    async (_state, form) => {
      const profile = { name: String(form.get('name')), image: String(form.get('image')) || null }
      const { error } = await authClient.updateUser(profile)

      if (error) {
        // The session has ended: the header has to know it, and the page leads to the login
        if (error.status === 401) {
          await refetch()
          router.refresh()
        }

        return { ...profile, error: errorMessage(error) }
      }

      router.refresh()
      return { ...profile, success: t('saved') }
    },
    { name: user.name, image: user.image }
  )

  return (
    <form action={save}>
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
          label={t('image')}
          name='image'
          type='url'
          pattern='https?://.+'
          maxLength={2048}
          placeholder='https://'
          defaultValue={state.image ?? ''}
        />
        <FormStatus result={state} />
        <Button type='submit' disabled={isPending}>
          {t('submit')}
        </Button>
      </FieldGroup>
    </form>
  )
}
