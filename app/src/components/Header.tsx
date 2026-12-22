import { Link } from '@tanstack/react-router'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { ThemeToggle } from '@/components/ThemeToggle'
import { UserMenu } from '@/components/UserMenu'
import type { User } from '@/lib/auth.functions'

export function Header({ user }: { user: User | null }) {
  return (
    <header className='flex min-h-14 flex-wrap items-center justify-end gap-2 border-b px-4 py-2'>
      <Link className='mr-auto font-semibold' to='/'>
        Fullstack Basic Starter
      </Link>
      <ThemeToggle />
      <LanguageSwitcher />
      <UserMenu user={user} />
    </header>
  )
}
