import { createFileRoute, redirect } from '@tanstack/react-router'

// The pages in _authed/ need a session: the guests log in first, and then come back
export const Route = createFileRoute('/_authed')({
  beforeLoad: ({ context: { user }, location }) => {
    if (!user) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }

    return { user }
  }
})
