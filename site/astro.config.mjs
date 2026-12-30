import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// The hub is served by the oriz-apps Worker under /apps/. scripts/postbuild.mjs copies dist/ to dist-worker/apps/.
export default defineConfig({
  site: 'https://oriz.in',
  base: '/apps',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: { dedupe: ['react', 'react-dom', 'lucide-react'] },
    ssr: {
      noExternal: [
        'lucide-react', 'radix-ui', 'cmdk', /^@radix-ui\//,
        'react-remove-scroll', 'react-remove-scroll-bar', 'react-style-singleton',
        'use-callback-ref', 'use-sidecar',
      ],
    },
  },
});
