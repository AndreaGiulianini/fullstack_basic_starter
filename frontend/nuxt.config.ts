import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-21',
  devtools: { enabled: true },
  modules: ['@nuxtjs/i18n', '@pinia/nuxt', '@nuxtjs/color-mode', '@nuxt/fonts', '@vueuse/nuxt'],
  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Fullstack Basic Starter'
    }
  },

  runtimeConfig: {
    // Address of the API for the server render, set by NUXT_API_URL
    apiUrl: 'http://localhost'
  },

  typescript: {
    typeCheck: true
  },

  vite: {
    plugins: [tailwindcss()]
  },

  // The families come from the --font-* variables in main.css
  fonts: {
    defaults: { weights: ['100 900'], styles: ['normal'] }
  },

  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'it', language: 'it', name: 'Italiano', file: 'it.json' },
      { code: 'es', language: 'es', name: 'Español', file: 'es.json' },
      { code: 'fr', language: 'fr', name: 'Français', file: 'fr.json' }
    ]
  }
})
