import { render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import Providers from '@/app/providers'
import messages from '../messages/en.json'

/**
 * Render a component inside the providers of the root layout
 */
export const renderWithProviders = (component: ReactNode) =>
  render(
    <NextIntlClientProvider locale='en' messages={messages}>
      <Providers>{component}</Providers>
    </NextIntlClientProvider>
  )
