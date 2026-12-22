import { createFileRoute, redirect } from '@tanstack/react-router'

// The pages in _guest/ are for the visitors without a session: the others go to the home page
export const Route = createFileRoute('/_guest')({
  beforeLoad: ({ context }) => {
    if (context.user) {
      throw redirect({ to: '/' })
    }
  }
})
