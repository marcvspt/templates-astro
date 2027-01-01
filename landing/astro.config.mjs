// @ts-check
import { defineConfig, envField } from 'astro/config';
import { getEnv, validateEnvVariable } from 'astro/env/runtime';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const schema = {
  SITE_URL: envField.string({ context: 'server', access: 'public', optional: true, url: true }),
};

// Astro necesita site antes de que esté disponible astro:env/server.
const site = getEnv('SITE_URL')?.trim() || undefined;
if (!validateEnvVariable(site, schema.SITE_URL).ok) {
  throw new Error('SITE_URL debe ser una URL válida.');
}
if (site && (!/^https?:\/\//.test(site) || new URL(site).origin !== site.replace(/\/$/, ''))) {
  throw new Error('SITE_URL debe ser un origen HTTP o HTTPS sin rutas.');
}

export default defineConfig({
  env: { schema },
  site,
  output: 'static',
  prefetch: false,
  adapter: netlify(),
  integrations: site ? [sitemap({ filter: url => new URL(url).pathname === '/' })] : [],
  vite: { plugins: [tailwindcss()] },
});
