import { describe, expect, it } from 'vitest'
import en from '~~/i18n/locales/en.json'

const files = import.meta.glob<typeof en>('~~/i18n/locales/*.json', { eager: true, import: 'default' })

/**
 * List the texts of a file as "Login.title", in alphabetical order
 */
const keys = (texts: Record<string, Record<string, string>>) =>
  Object.entries(texts)
    .flatMap(([section, texts]) => Object.keys(texts).map((key) => `${section}.${key}`))
    .sort()

describe('locales', () => {
  it.each(Object.entries(files))('has every text in %s', (_file, texts) => {
    expect(keys(texts)).toEqual(keys(en))
  })
})
