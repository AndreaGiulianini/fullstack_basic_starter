import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

// Nitro's dev server only answers this machine and approved devices. In Docker every
// request comes from Traefik, so the compose file names the addresses to trust
const trustedIPs = process.env.DEV_TRUSTED_PROXIES?.split(',') ?? []

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0'
  },
  resolve: {
    tsconfigPaths: true
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ srcDirectory: 'src' }),
    viteReact(),
    nitro({ devServer: { accessControl: { trustedIPs, trustedHosts: ['localhost'] } } })
  ]
})
