import { useTranslation } from 'react-i18next'
import type { authClient } from '@/lib/auth-client'

type ErrorCode = keyof typeof authClient.$ERROR_CODES

const COMMON_ERRORS: Record<number, 'Form.invalid' | 'Form.tooManyAttempts'> = {
  400: 'Form.invalid',
  429: 'Form.tooManyAttempts'
}

/**
 * Finds the message for a request that failed: each form passes the ones for
 * the errors that it expects
 */
export function useErrorMessage() {
  const { t } = useTranslation()

  return ({ code, status }: { code?: string; status: number }, expected: Partial<Record<ErrorCode, string>> = {}) =>
    expected[code as ErrorCode] ?? t(COMMON_ERRORS[status] ?? 'Form.failed')
}
