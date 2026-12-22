import { type ComponentProps, useId } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/**
 * An input with its label. The id is generated because Next.js keeps the pages
 * left behind in the document, where two of them may have the same field
 */
export function TextField({ label, ...props }: ComponentProps<typeof Input> & { label: string }) {
  const id = useId()

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} {...props} />
    </Field>
  )
}
