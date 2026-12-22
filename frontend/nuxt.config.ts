import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-21',
  devtools: { enabled: false },

  // Modules
  modules: ['@nuxtjs/i18n', '@pinia/nuxt', '@nuxtjs/color-mode', '@nuxt/fonts', '@vueuse/nuxt'],

  vite: {
    plugins: [tailwindcss()]
  },

  // TypeScript configuration
  typescript: {
    typeCheck: true
  },

  // CSS
  css: ['~/assets/css/main.css'],

  // i18n configuration
  i18n: {
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'it', language: 'it', name: 'Italiano', file: 'it.json' },
      { code: 'es', language: 'es', name: 'Español', file: 'es.json' },
      { code: 'fr', language: 'fr', name: 'Français', file: 'fr.json' }
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root'
    }
  },

  // Color mode configuration
  colorMode: {
    classSuffix: ''
  },

  // Fonts (the families come from the --font-* variables in main.css)
  fonts: {
    defaults: { weights: ['100 900'], styles: ['normal'] }
  },

  // Runtime config
  runtimeConfig: {
    // Server only. Overridable with NUXT_API_URL
    apiUrl: 'http://api:5000',
    public: {
      // Overridable with NUXT_PUBLIC_ENVIRONMENT
      environment: 'development'
    }
  },

  // Dev server configuration for Docker
  devServer: {
    host: '0.0.0.0',
    port: 3000
  },

  // App configuration
  app: {
    head: {
      title: 'Fullstack Basic Starter',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Nuxt frontend starter' }
      ]
    }
  }
})
