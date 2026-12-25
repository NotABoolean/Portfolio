import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://rsebastian.dev',
  output: 'static',
  integrations: [
    svelte(),
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: {
          es: 'es-ES',
          ca: 'ca-ES',
          en: 'en-US',
          it: 'it-IT',
          de: 'de-DE',
        },
      },
      filter: (page) => !page.includes('/404'),
    }),
  ],
  i18n: {
    locales: ['es', 'ca', 'en', 'it', 'de'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
