import { defineConfig } from 'vite';

// Cloudflare Pages serves the site at the root; GitHub Pages serves it under /Hearly_Website/.
export default defineConfig({
  base: process.env.CF_PAGES ? '/' : '/Hearly_Website/',
});
