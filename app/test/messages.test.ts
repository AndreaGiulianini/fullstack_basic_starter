import { describe, expect, it } from 'vitest'
import { routing } from '@/i18n/routing'
import en from '../messages/en.json'

/**
 * List the texts of a file as "Login.title", in alphabetical order
 */
const keys = (messages: Record<string, Record<string, string>>) =>
  Object.entries(messages)
    .flatMap(([section, texts]) => Object.keys(texts).map((key) => `${section}.${key}`))
    .sort()

describe('messages', () => {
  it.each(routing.locales)('has every text in %s', async (locale) => {
    const { default: messages } = await import(`../messages/${locale}.json`)

    expect(keys(messages)).toEqual(keys(en))
  })
})
