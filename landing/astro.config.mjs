// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.SITE_URL?.trim() || undefined;
if (site && (!/^https?:\/\//.test(site) || new URL(site).origin !== site.replace(/\/$/, ''))) {
  throw new Error('SITE_URL debe ser un origen HTTP o HTTPS sin rutas.');
}

export default defineConfig({
  site,
  output: 'static',
  adapter: netlify(),
  integrations: site ? [sitemap({ filter: url => new URL(url).pathname === '/' })] : [],
  vite: { plugins: [tailwindcss()] },
});
