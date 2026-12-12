import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://oriz.in',
  base: '/app',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    react(),
    AstroPWAIntegration({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Oriz App', short_name: 'Oriz', id: '/app/', start_url: '/app/', scope: '/app/',
        display: 'standalone', background_color: '#ffffff', theme_color: '#171717',
        icons: [{ src: '/app/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      generateSW: {
        globPatterns: ['**/*.{js,css,html,svg}'],
        globIgnores: ['**/index.esm*', '**/auth.*', '**/firebase*', '**/messaging*', '**/firestore*'],
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: '/app/index.html',
        navigateFallbackAllowlist: [/^\/app\//],
        runtimeCaching: [{ urlPattern: ({ request }) => request.mode === 'navigate', handler: 'NetworkFirst',
          options: { cacheName: 'oriz-app-pages', networkTimeoutSeconds: 3 } }],
      },
      experimental: { directoryAndTrailingSlashHandler: true },
    }),
  ],
  vite: { plugins: [tailwindcss()], envPrefix: 'FIREBASE_ORIZ_IN_', ssr: { noExternal: ['@chirag127/oriz-shell'] } },
});
