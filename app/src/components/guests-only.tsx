import { redirect } from 'next/navigation'
import { getUser } from '@/lib/api'

/**
 * Sends the signed-in users away from a page that is of no use to them. Goes in
 * its own Suspense, so that the page does not wait for the answer
 */
export async function GuestsOnly() {
  if (await getUser()) {
    redirect('/')
  }

  return null
}
