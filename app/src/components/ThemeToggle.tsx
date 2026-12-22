import { MoonIcon, SunIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/**
 * Changes the theme and remembers it. The script in the root route applies it to
 * the pages that open later
 */
export function ThemeToggle() {
  const { t } = useTranslation()

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle('dark')
    localStorage.theme = isDark ? 'dark' : 'light'
  }

  return (
    <Button variant='ghost' size='icon' aria-label={t('Header.theme')} onClick={toggleTheme}>
      <SunIcon className='dark:hidden' />
      <MoonIcon className='hidden dark:block' />
    </Button>
  )
}
