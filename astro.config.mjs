import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://rsebastian.dev',
  output: 'static',
  adapter: cloudflare(),
  integrations: [
    svelte(),
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          ca: 'ca-ES',
          es: 'es-ES',
          en: 'en-US',
          it: 'it-IT',
          de: 'de-DE',
        },
      },
    }),
  ],
  i18n: {
    locales: ['ca', 'es', 'en', 'it', 'de'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});