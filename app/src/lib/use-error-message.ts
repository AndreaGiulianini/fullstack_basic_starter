import { useTranslations } from 'next-intl'
import type { authClient } from '@/lib/auth-client'

type ErrorCode = keyof typeof authClient.$ERROR_CODES

const COMMON_ERRORS: Record<number, 'invalid' | 'tooManyAttempts'> = { 400: 'invalid', 429: 'tooManyAttempts' }

/**
 * Finds the message for a request that failed: each form passes the ones for
 * the errors that it expects
 */
export function useErrorMessage() {
  const t = useTranslations('Form')

  return ({ code, status }: { code?: string; status: number }, expected: Partial<Record<ErrorCode, string>> = {}) =>
    expected[code as ErrorCode] ?? t(COMMON_ERRORS[status] ?? 'failed')
}
