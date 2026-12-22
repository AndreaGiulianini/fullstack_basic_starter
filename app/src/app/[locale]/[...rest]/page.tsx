import { notFound } from 'next/navigation'

// Brings the unknown addresses to not-found.tsx, which has the header and the translations
export default function UnknownPage() {
  notFound()
}
