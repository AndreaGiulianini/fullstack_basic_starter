import { describe, expect, it } from 'vitest'
import { LANGUAGES, makeI18n } from '@/i18n'
import en from '@/locales/en.json'

/**
 * List the texts of a file as "Login.title", in alphabetical order
 */
const keys = (texts: Record<string, Record<string, string>>) =>
  Object.entries(texts)
    .flatMap(([section, texts]) => Object.keys(texts).map((key) => `${section}.${key}`))
    .sort()

describe('locales', () => {
  const i18n = makeI18n()

  it.each(Object.keys(LANGUAGES))('has every text in %s', (language) => {
    expect(keys(i18n.getResourceBundle(language, 'translation'))).toEqual(keys(en))
  })
})
