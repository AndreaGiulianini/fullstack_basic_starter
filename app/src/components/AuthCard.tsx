import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description?: string
  children: ReactNode
  /** The links to the other pages */
  footer: ReactNode
}

/**
 * The frame of the pages to log in, register and recover the password
 */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <main className='flex flex-1 items-center justify-center p-4'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>
            <h1>{title}</h1>
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className='flex-col items-start gap-2 [&_a]:underline [&_a]:underline-offset-4'>
          {footer}
        </CardFooter>
      </Card>
    </main>
  )
}
