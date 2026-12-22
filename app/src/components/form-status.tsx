'use client'

import { useLayoutEffect, useState } from 'react'
import { FieldError } from '@/components/ui/field'

export interface FormResult {
  error?: string
  success?: string
}

/**
 * How the last submission of a form went. Next.js keeps the state of the pages
 * left behind, so the message is dropped when its page is hidden
 */
export function FormStatus({ result }: { result: FormResult }) {
  const [oldResult, setOldResult] = useState<FormResult>()
  const { error, success } = result === oldResult ? {} : result

  useLayoutEffect(() => () => setOldResult(result), [result])

  return (
    <>
      <FieldError>{error}</FieldError>
      {/* Always in the page: the screen readers announce what changes in it */}
      <div role='status' className='text-sm empty:sr-only'>
        {success}
      </div>
    </>
  )
}
