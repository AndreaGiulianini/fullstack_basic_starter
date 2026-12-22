import Link from 'next/link'
import { LanguageSwitcher } from '@/components/language-switcher'
import { ThemeToggle } from '@/components/theme-toggle'
import { UserMenu } from '@/components/user-menu'

export function Header() {
  return (
    <header className='flex min-h-14 flex-wrap items-center justify-end gap-2 border-b px-4 py-2'>
      <Link className='mr-auto font-semibold' href='/'>
        Fullstack Basic Starter
      </Link>
      <ThemeToggle />
      <LanguageSwitcher />
      <UserMenu />
    </header>
  )
}
