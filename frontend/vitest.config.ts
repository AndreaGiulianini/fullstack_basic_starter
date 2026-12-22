import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

// https://nuxt.com/docs/getting-started/testing
export default defineConfig({
  test: {
    projects: [
      // Components and stores, in a simulated browser with the Nuxt runtime
      await defineVitestProject({
        test: { name: 'nuxt', include: ['test/nuxt/**/*.test.ts'], environment: 'nuxt' }
      }),
      // The built application, through HTTP
      {
        test: { name: 'e2e', include: ['test/e2e/**/*.test.ts'], environment: 'node' }
      }
    ]
  }
})
