// @ts-check
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Set by the GitHub Pages workflow (from actions/configure-pages); unset in local dev.
const { SITE_URL, BASE_PATH } = process.env;

export default defineConfig({
  site: SITE_URL || undefined,
  base: BASE_PATH || undefined,
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
  },
});
