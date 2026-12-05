import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA, type VitePluginPWAAPI } from 'vite-plugin-pwa'

// vite-plugin-pwa's own closeBundle never writes sw.js under TanStack Start's
// multi-environment build (client + ssr), so generate it once after all environments are built.
function pwaAfterBuildApp(): Plugin {
  return {
    name: 'pwa-after-build-app',
    apply: 'build',
    buildApp: {
      order: 'post',
      async handler(builder) {
        const pwa = builder.config.plugins.find((p) => p.name === 'vite-plugin-pwa')
        await (pwa?.api as VitePluginPWAAPI | undefined)?.generateSW()
      },
    },
  }
}

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    VitePWA({
      // Static assets live in dist/client; the worker lives in dist/server.
      outDir: 'dist/client',
      registerType: 'autoUpdate',
      // No index.html to inject into: the manifest link and registerSW live in src/routes/__root.tsx.
      injectRegister: false,
      manifest: {
        name: 'كافيه أهل السنة',
        short_name: 'أهل السنة',
        description: 'قهوة طيبة .. في أجواء مميزة',
        theme_color: '#160F0B',
        background_color: '#160F0B',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        lang: 'ar',
        dir: 'rtl',
        orientation: 'portrait-primary',
        categories: ['food', 'lifestyle'],
        icons: [
          {
            src: '/icons/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Static files only: pages, /admin and /_serverFn/* always go to the server.
        globPatterns: ['**/*.{js,css,ico,png,svg,jpg,jpeg,webp,avif,woff2}'],
        navigateFallback: null,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'remote-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
    pwaAfterBuildApp(),
  ],
  build: {
    sourcemap: false,
  },
})
