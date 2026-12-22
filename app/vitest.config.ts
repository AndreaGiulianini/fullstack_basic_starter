import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Without the plugins of vite.config.ts: the components do not need a server
export default defineConfig({
  plugins: [viteReact()],
  resolve: { tsconfigPaths: true },
  test: { environment: 'jsdom' }
})
