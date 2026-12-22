'use client'

import { MoonIcon, SunIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'

/**
 * Changes the theme and remembers it. The script in the layout applies it to
 * the pages that open later
 */
export function ThemeToggle() {
  const t = useTranslations('Header')

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle('dark')
    localStorage.theme = isDark ? 'dark' : 'light'
  }

  return (
    <Button variant='ghost' size='icon' aria-label={t('theme')} onClick={toggleTheme}>
      <SunIcon className='dark:hidden' />
      <MoonIcon className='hidden dark:block' />
    </Button>
  )
}
