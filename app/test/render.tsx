import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { Provider as ReduxProvider } from 'react-redux'
import { makeI18n } from '@/i18n'
import { makeStore } from '@/lib/store'

/**
 * Render a component inside the providers of the router
 */
export const renderWithProviders = (component: ReactNode) =>
  render(
    <I18nextProvider i18n={makeI18n()}>
      <ReduxProvider store={makeStore()}>{component}</ReduxProvider>
    </I18nextProvider>
  )
