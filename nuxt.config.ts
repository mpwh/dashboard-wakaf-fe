const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    backendBaseURL: env.NUXT_BACKEND_BASE_URL || env.BACKEND_BASE_URL || 'https://api-dashboard-wakaf.kareemstudio.dev',
    public: {
      apiBase: env.NUXT_PUBLIC_API_BASE || '',
    },
  },
  css: ['~/assets/css/tailwind.css'],
  modules: [
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@vueuse/nuxt',
    'nuxt-icon-tw'
  ],
  shadcn: {
    /**
     * Prefix for all the imported components
     */
    prefix: '',
    /**
     * Directory that the component lives in.
     * @default "./components/ui"
     */
    componentDir: './app/components/ui'
  }
})
