'use client'

import { type ReactNode, useState } from 'react'
import { Provider } from 'react-redux'
import { makeStore } from '@/redux/store'

export default function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore)

  return <Provider store={store}>{children}</Provider>
}
