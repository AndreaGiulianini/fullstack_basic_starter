interface SubmitMessages {
  /** Shown when the API has accepted the form */
  success?: string
  /** Shown for the fields that the API refuses */
  errors?: Record<string, string>
}

const COMMON_ERRORS: Record<number, string> = { 422: 'Form.invalid', 429: 'Form.tooManyAttempts' }

/**
 * Send a form and tell how it went. The messages are keys of the texts in
 * i18n/locales, which FormStatus shows
 */
export const useSubmit = (send: () => Promise<unknown>, messages: SubmitMessages = {}) => {
  const auth = useAuthStore()
  const isSubmitting = ref(false)
  const error = ref('')
  const success = ref('')

  const submit = async () => {
    isSubmitting.value = true
    error.value = ''
    success.value = ''

    try {
      await send()
      success.value = messages.success ?? ''
    } catch (cause) {
      // Without a status, the API is unreachable
      const { status = 0, data } = cause as { status?: number; data?: { errors?: Record<string, string[]> } }
      const [field = ''] = Object.keys(data?.errors ?? {})
      error.value = messages.errors?.[field] ?? COMMON_ERRORS[status] ?? 'Form.failed'

      // The session has ended: the server leads the guests from this page to the login
      if (status === 401 && auth.user) {
        reloadNuxtApp()
      }
    } finally {
      isSubmitting.value = false
    }
  }

  return { submit, isSubmitting, error, success }
}
