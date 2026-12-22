'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

/**
 * The links of the account. The session is read in the browser, so the pages can
 * be static: Better Auth also extends it there, before it expires
 */
export function UserMenu() {
  const t = useTranslations('Header')
  const errorMessage = useErrorMessage()
  const { data: session, isPending } = authClient.useSession()
  const [error, setError] = useState<string>()

  if (isPending) {
    return null
  }

  if (!session) {
    return (
      <nav className='flex gap-2'>
        <Link className={buttonVariants({ variant: 'ghost' })} href='/login'>
          {t('login')}
        </Link>
        <Link className={buttonVariants()} href='/register'>
          {t('register')}
        </Link>
      </nav>
    )
  }

  const { name, image } = session.user

  const logout = async () => {
    const { error } = await authClient.signOut()

    if (error) {
      setError(errorMessage(error))
      return
    }

    // A full load of the page, which forgets everything about the user
    window.location.assign('/')
  }

  return (
    <nav className='flex items-center gap-2'>
      <FieldError>{error}</FieldError>
      <Link className={buttonVariants({ variant: 'ghost' })} href='/profile'>
        <Avatar size='sm'>
          <AvatarImage src={image ?? undefined} alt='' />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className='max-w-32 truncate'>{name}</span>
      </Link>
      <Button variant='outline' onClick={logout}>
        {t('logout')}
      </Button>
    </nav>
  )
}
