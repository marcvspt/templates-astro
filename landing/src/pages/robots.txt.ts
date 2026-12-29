import type { APIRoute } from 'astro';
import { routes } from '@/lib/navigation.ts';

export const GET: APIRoute = ({ site }) => new Response(
  'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + new URL(routes.sitemap, site).href + '\n' : ''),
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
