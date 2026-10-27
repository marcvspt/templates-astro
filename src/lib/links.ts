import { TEXTS_GENERAL } from '@/lib/texts.ts';
import type { LinkItem } from '@/lib/types/site.ts';

// URL ficticia: sustituir o quitar este recurso antes de publicar.
export const EXTERNAL_RESOURCES: LinkItem[] = [
  {
    id: 'repository',
    label: TEXTS_GENERAL.links.repository,
    href: 'https://example.com/repository',
  },
];
