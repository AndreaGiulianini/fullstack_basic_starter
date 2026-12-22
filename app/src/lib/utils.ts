export { cn } from 'cn'

/**
 * The head of a page, with its title
 */
export const pageHead = (title: string) => ({ meta: [{ title: `${title} | Fullstack Basic Starter` }] })

/**
 * Keep an address only if it is a page of this site: the one in a link may come
 * from anyone
 */
export const internalPage = (address: unknown) => {
  if (typeof address !== 'string' || !address.startsWith('/')) {
    return undefined
  }

  const { pathname, search } = new URL(`http://localhost${address}`)

  // Two slashes at the start would lead to another site
  return pathname.startsWith('//') ? undefined : pathname + search
}
