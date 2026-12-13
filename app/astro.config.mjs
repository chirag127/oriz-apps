import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import { defineConfig } from 'astro/config';

// Tauri sets TAURI_ENV_PLATFORM for beforeDevCommand and beforeBuildCommand.
// A native build serves from the app root and has no service worker (vite-pwa breaks on tauri://localhost).
const native = Boolean(process.env.TAURI_ENV_PLATFORM);

export default defineConfig({
  site: 'https://oriz.in',
  base: native ? '/' : '/app',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    react(),
    AstroPWAIntegration({
      disable: native,
      registerType: 'autoUpdate',
      manifest: {
        name: 'Oriz App', short_name: 'Oriz', id: '/app/', start_url: '/app/', scope: '/app/',
        display: 'standalone', background_color: '#ffffff', theme_color: '#171717',
        icons: [
          { src: '/app/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/app/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/app/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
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
