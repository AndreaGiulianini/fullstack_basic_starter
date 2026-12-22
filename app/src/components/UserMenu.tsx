import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import type { User } from '@/lib/auth.functions'
import { authClient } from '@/lib/auth-client'
import { useErrorMessage } from '@/lib/use-error-message'

/**
 * The links of the account
 */
export function UserMenu({ user }: { user: User | null }) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const router = useRouter()
  const [logoutError, setLogoutError] = useState<string>()

  // The user comes from the server, but only the browser can extend the session: this hook does, before it expires
  authClient.useSession()

  if (!user) {
    return (
      <nav className='flex gap-2'>
        <Link className={buttonVariants({ variant: 'ghost' })} to='/login'>
          {t('Header.login')}
        </Link>
        <Link className={buttonVariants()} to='/register'>
          {t('Header.register')}
        </Link>
      </nav>
    )
  }

  const logout = async () => {
    const { error } = await authClient.signOut()
    setLogoutError(error ? errorMessage(error) : undefined)

    if (!error) {
      await router.navigate({ to: '/' })
    }
  }

  return (
    <nav className='flex items-center gap-2'>
      <FieldError>{logoutError}</FieldError>
      <Link className={buttonVariants({ variant: 'ghost' })} to='/profile'>
        <Avatar size='sm'>
          <AvatarImage src={user.image ?? undefined} alt='' />
          <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className='max-w-32 truncate'>{user.name}</span>
      </Link>
      <Button variant='outline' onClick={logout}>
        {t('Header.logout')}
      </Button>
    </nav>
  )
}
