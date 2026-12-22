import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Trans, useTranslation } from 'react-i18next'
import { Counter } from '@/components/Counter'

// Runs on the server only, which needs the full address of the API: the browser
// reaches it on the same origin as the pages
const getApiHealth = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const response = await fetch(`${process.env.API_URL}/api/health`)
    return { online: response.ok }
  } catch (error) {
    console.error('Failed to fetch the API health:', error)
    return { online: false }
  }
})

export const Route = createFileRoute('/')({
  loader: () => getApiHealth(),
  component: HomePage
})

function HomePage() {
  const { t } = useTranslation()
  const { online } = Route.useLoaderData()

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center'>
      <h1 className='text-4xl font-bold sm:text-6xl'>
        <Trans
          i18nKey='HomePage.title'
          components={{
            // biome-ignore lint/a11y/useAnchorContent: its content comes from the translation
            startLink: <a className='underline underline-offset-8' href='https://tanstack.com/start' />
          }}
        />
      </h1>
      <Counter />
      <p className='text-sm text-muted-foreground'>{online ? t('HomePage.apiOnline') : t('HomePage.apiOffline')}</p>
    </main>
  )
}
