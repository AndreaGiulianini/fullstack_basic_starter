import { createFormHook, createFormHookContexts } from '@tanstack/react-form'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

function TextField({ label, ...props }: ComponentProps<typeof Input> & { label: string }) {
  const { name, state, handleBlur, handleChange } = useFieldContext<string>()
  const isInvalid = !state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        name={name}
        value={state.value}
        onBlur={handleBlur}
        onChange={(event) => handleChange(event.target.value)}
        aria-invalid={isInvalid}
        {...props}
      />
      <FieldError>{state.meta.errors[0]}</FieldError>
    </Field>
  )
}

function CheckboxField({ label }: { label: string }) {
  const { name, state, handleBlur, handleChange } = useFieldContext<boolean>()

  return (
    <Field orientation='horizontal'>
      <Checkbox id={name} name={name} checked={state.value} onBlur={handleBlur} onCheckedChange={handleChange} />
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
    </Field>
  )
}

/**
 * How the last submission went: the error comes from the `onSubmitAsync`
 * validator of the form
 */
function FormStatus({ success }: { success?: string }) {
  const form = useFormContext()

  return (
    <form.Subscribe selector={({ errorMap, isSubmitSuccessful }) => ({ error: errorMap.onSubmit, isSubmitSuccessful })}>
      {({ error, isSubmitSuccessful }) => (
        <>
          <FieldError>{error}</FieldError>
          {/* Always in the page: the screen readers announce what changes in it */}
          <div role='status' className='text-sm empty:sr-only'>
            {isSubmitSuccessful && success}
          </div>
        </>
      )}
    </form.Subscribe>
  )
}

/**
 * Submits with JavaScript. Until the page is ready the browser sends the form by
 * itself: with POST, the password does not end up in the address
 */
function Form(props: ComponentProps<'form'>) {
  const form = useFormContext()

  return (
    <form
      method='post'
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
      {...props}
    />
  )
}

function SubmitButton({ children }: { children: ReactNode }) {
  const form = useFormContext()

  return (
    <form.Subscribe selector={({ isSubmitting }) => isSubmitting}>
      {(isSubmitting) => (
        <Button type='submit' disabled={isSubmitting}>
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}

// The forms of the app: TanStack Form, with these components already connected to its state
export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, CheckboxField },
  formComponents: { Form, FormStatus, SubmitButton }
})
