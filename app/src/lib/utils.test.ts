import { describe, expect, it } from 'vitest'
import { internalPage } from './utils'

describe('internalPage', () => {
  it.each([
    [undefined, undefined],
    [1, undefined],
    ['/profile?tab=1', '/profile?tab=1'],
    ['//example.com', undefined],
    ['/.//example.com', undefined],
    ['https://example.com', undefined]
  ])('turns %s into %s', (address, page) => {
    expect(internalPage(address)).toBe(page)
  })
})
