import { publicPath } from '@/lib/routes.ts';
import type { APIRoute } from 'astro';
import { TEXTS_GENERAL } from '@/lib/texts.ts';

// La política pública es fija: generarla durante el build incluso en salida server.
// No mantener también public/robots.txt; ambos definirían la misma ruta.
export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    throw new Error(TEXTS_GENERAL.errors.siteRequired);
  }

  const sitemapURL = new URL(publicPath('/sitemap-index.xml'), site);
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${sitemapURL.href}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
