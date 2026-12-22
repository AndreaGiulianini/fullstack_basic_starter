import { createRouter } from '@tanstack/react-router'
import { I18nextProvider } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'
import { makeI18n } from '@/i18n'
import { makeStore } from '@/redux/store'
import { routeTree } from './routeTree.gen'

// Called once per request on the server and once in the browser, so everything
// created here is safe to hold request state
export const getRouter = () => {
  const store = makeStore()
  const i18n = makeI18n()

  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    Wrap: ({ children }) => (
      <I18nextProvider i18n={i18n}>
        <ReduxProvider store={store}>{children}</ReduxProvider>
      </I18nextProvider>
    )
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
