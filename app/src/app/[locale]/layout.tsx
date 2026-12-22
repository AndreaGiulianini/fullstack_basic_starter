import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getTranslations } from 'next-intl/server'
import { Header } from '@/components/header'
import { routing } from '@/i18n/routing'
import Providers from '../providers'
import '../globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
})

// Runs before the first paint: the theme is the one chosen in the header, or else the one of the system
const themeScript = `
  const systemTheme = matchMedia('(prefers-color-scheme: dark)')

  const applyTheme = () => {
    const isDark = localStorage.theme ? localStorage.theme === 'dark' : systemTheme.matches
    document.documentElement.classList.toggle('dark', isDark)
  }

  applyTheme()
  systemTheme.addEventListener('change', applyTheme)
`

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('HomePage')

  return {
    title: { default: 'Fullstack Basic Starter', template: '%s | Fullstack Basic Starter' },
    description: t('description')
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script>{themeScript}</script>
      </head>
      <body className='flex min-h-full flex-col'>
        <NextIntlClientProvider>
          <Providers>
            <Header />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
