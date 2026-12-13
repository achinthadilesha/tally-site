// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Served by GitHub Pages from https://achinthadilesha.github.io/tally-site/
export default defineConfig({
  site: 'https://achinthadilesha.github.io',
  base: '/tally-site',
  trailingSlash: 'always',
  // Fetch a page as soon as its link is pointed at, so moving around is instant.
  prefetch: { prefetchAll: true },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
