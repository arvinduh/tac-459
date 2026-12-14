// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// Preview deployment on GitHub Pages. At cutover, `site` becomes the course
// domain and `base` becomes '/'.
export default defineConfig({
  site: 'https://arvinduh.github.io',
  base: '/tac-459',
  trailingSlash: 'always',
  // Pages load ahead of the click: header links as soon as they show, every
  // other link on hover (touch is handled in BaseLayout).
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap()],
  vite: {
    build: {
      // A page's own styles (a few kB) ride inside its HTML, so a prefetched
      // page swaps in without waiting on one more stylesheet; the shared
      // site stylesheet stays a cached file.
      assetsInlineLimit: (file, content) =>
        file.endsWith('.css') ? content.length < 12_000 : undefined,
    },
  },
});
