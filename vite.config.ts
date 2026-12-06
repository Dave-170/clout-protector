import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// GitHub Pages serves the site from /<repo>/. CI sets BASE_PATH; local dev uses /.
const base = process.env.BASE_PATH ?? '/'
// Link previews need full addresses. CI passes the Pages URL; this default is where the repository publishes.
const siteUrl = process.env.SITE_URL ?? 'https://dave-170.github.io/clout-protector/'

export default defineConfig({
  base,
  plugins: [
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    },
    react(),
    tailwindcss(),
    VitePWA({
      // Ask before swapping in a new version, so nobody loses their place mid-review.
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Clout Protector',
        short_name: 'Clout Protector',
        description: "See who you follow that doesn't follow you back. Runs entirely on your device.",
        start_url: `${base}app/`,
        scope: base,
        display: 'standalone',
        background_color: '#0c0f0d',
        theme_color: '#0c0f0d',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: null,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // The app's main chunk is React, Radix and Motion: about 500 kB, 165 kB gzipped. The dashboard and
    // zip.js load separately, on demand.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        landing: fileURLToPath(new URL('./index.html', import.meta.url)),
        app: fileURLToPath(new URL('./app/index.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
