import { createRootRouteWithContext, HeadContent, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AppStore } from '@/lib/store'
import appCss from '@/styles.css?url'

export const Route = createRootRouteWithContext<{ store: AppStore }>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Fullstack Basic Starter' },
      { name: 'description', content: 'TanStack Start + Fastify 5 fullstack starter' }
    ],
    links: [{ rel: 'stylesheet', href: appCss }]
  }),
  shellComponent: RootDocument
})

function RootDocument({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()

  return (
    <html lang={i18n.language} className='h-full antialiased'>
      <head>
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
