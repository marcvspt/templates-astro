import { TEXTS_GENERAL } from '@/lib/texts.ts';
import type { SiteData } from '@/lib/types/site.ts';

// El dominio solo vive en astro.config.mjs; no añadir una segunda URL base.
export const SITE_DATA = {
  ...TEXTS_GENERAL.site,
} satisfies SiteData;

export const SITE_LOCALE = {
  html: 'es',
  date: 'es-MX',
  sort: 'es',
  timeZone: 'America/Mexico_City',
} as const;
