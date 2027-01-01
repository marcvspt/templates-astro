// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Base pública estática. Cambiar el dominio antes de publicar.
// Para SSR, elegir el adaptador y output que necesite el proyecto.
export default defineConfig({
  site: 'https://example.com',
  output: 'static',
  integrations: [sitemap({ filter: url => !new URL(url).pathname.replace(/\/$/, '').endsWith('/legal') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
