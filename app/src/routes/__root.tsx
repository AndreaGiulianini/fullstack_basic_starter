import { createRootRouteWithContext, HeadContent, Outlet, ScriptOnce, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { i18n } from 'i18next'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Header } from '@/components/Header'
import { getUser } from '@/lib/auth.functions'
import type { AppStore } from '@/lib/store'
import appCss from '@/styles.css?url'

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

export const Route = createRootRouteWithContext<{ store: AppStore; i18n: i18n }>()({
  // Runs at every navigation, and when a link is preloaded: the pages always know who is signed in
  beforeLoad: async () => ({ user: await getUser() }),
  // The pages have the name of the user in them: no cache may keep them
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  head: ({ match }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Fullstack Basic Starter' },
      { name: 'description', content: match.context.i18n.t('HomePage.description') }
    ],
    links: [{ rel: 'stylesheet', href: appCss }]
  }),
  component: RootLayout,
  shellComponent: RootDocument
})

function RootLayout() {
  const { user } = Route.useRouteContext()

  return (
    <>
      <Header user={user} />
      <Outlet />
    </>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()

  return (
    <html lang={i18n.language} className='h-full antialiased' suppressHydrationWarning>
      <head>
        <ScriptOnce>{themeScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body className='flex min-h-full flex-col'>
        {children}
        <TanStackRouterDevtools position='bottom-right' />
        <Scripts />
      </body>
    </html>
  )
}
