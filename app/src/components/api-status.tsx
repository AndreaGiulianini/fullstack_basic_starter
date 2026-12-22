import { getTranslations } from 'next-intl/server'
import { getHealth } from '@/lib/api'

// Rendered on the server for every request: the browser only receives the text
export async function ApiStatus() {
  const [t, { status }] = await Promise.all([getTranslations('HomePage'), getHealth()])

  return <p className='text-sm text-muted-foreground'>{t('apiOnline', { status })}</p>
}
