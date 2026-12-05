/// <reference types="vite/client" />
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { StrictMode, useEffect, type ReactNode } from 'react'
import appCss from '../styles.css?url'

const title = 'كافيه أهل السنة | Ahl Al-Sunnah Café'
const shareDescription = 'قهوة طيبة .. في أجواء مميزة. اكتشف المنيو واستمتع بتجربة قهوة راقية.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' },
      { name: 'theme-color', content: '#160F0B' },
      {
        name: 'description',
        content: 'كافيه أهل السنة - قهوة طيبة في أجواء مميزة. اكتشف المنيو واستمتع بتجربة قهوة راقية.',
      },
      { property: 'og:title', content: title },
      { property: 'og:description', content: shareDescription },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'ar_EG' },
      { property: 'og:image', content: '/images/og-cover.jpg' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: shareDescription },
      { name: 'twitter:image', content: '/images/og-cover.jpg' },
      { title },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icons/favicon-32x32.png' },
      { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      // vite-plugin-pwa cannot inject this without an index.html.
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* #root carries the page-level layout rules in styles.css. */}
        <div id="root">{children}</div>
        <Scripts />
      </body>
    </html>
  )
}

function RootComponent() {
  useEffect(() => {
    // Client-only: registers the service worker generated at build time (a no-op in `vite dev`).
    void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))
  }, [])
  return (
    <StrictMode>
      <Outlet />
    </StrictMode>
  )
}
