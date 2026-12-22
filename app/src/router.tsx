import { createRouter } from '@tanstack/react-router'
import { I18nextProvider } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'
import { DefaultCatchBoundary } from '@/components/DefaultCatchBoundary'
import { NotFound } from '@/components/NotFound'
import { getPreferredLanguages, makeI18n } from '@/i18n'
import { makeStore } from '@/lib/store'
import { routeTree } from './routeTree.gen'

// Called once per request on the server and once in the browser, so everything
// created here is safe to hold request state
export const getRouter = () => {
  const i18n = makeI18n(getPreferredLanguages)
  let store = makeStore()

  const router = createRouter({
    routeTree,
    context: { store, i18n },
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: NotFound,
    // The browser starts from what the loaders put in the store on the server
    dehydrate: () => ({ reduxState: store.getState() }),
    hydrate: ({ reduxState }) => {
      store = makeStore(reduxState)
      router.options.context.store = store
    },
    // biome-ignore lint/correctness/noComponentHookFactories: getRouter runs once, so Wrap is always the same component
    Wrap: ({ children }) => (
      <I18nextProvider i18n={i18n}>
        <ReduxProvider store={store}>{children}</ReduxProvider>
      </I18nextProvider>
    )
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
