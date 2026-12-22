import { Card } from '@/components/ui/card'

export default function AuthLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <main className='flex flex-1 items-center justify-center p-4'>
      <Card className='w-full max-w-sm'>{children}</Card>
    </main>
  )
}
