/**
 * Keep an address only if it is a page of this site: the one in a link may come
 * from anyone
 */
export const internalPage = (address: unknown) => {
  if (typeof address !== 'string' || !address.startsWith('/')) {
    return '/'
  }

  const { pathname, search } = new URL(`http://localhost${address}`)

  // Two slashes at the start would lead to another site
  return pathname.startsWith('//') ? '/' : pathname + search
}
