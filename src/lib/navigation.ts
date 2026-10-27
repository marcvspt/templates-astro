import { TEXTS_GENERAL } from '@/lib/texts.ts';
import type { LinkItem, SitePage } from '@/lib/types/site.ts';

// Registrar solo páginas implementadas. La 404 no pertenece al menú.
export const SITE_PAGES = {
  Home: {
    id: 'home',
    label: TEXTS_GENERAL.navigation.home,
    href: '/',
    ...TEXTS_GENERAL.pages.Home,
  },
} satisfies Record<'Home', SitePage>;

export const MAIN_NAVIGATION: LinkItem[] = [SITE_PAGES.Home];
