export const routes = { home: '/', legal: '/legal/', main: '#main', sitemap: '/sitemap-index.xml' } as const;

export const legalHref = (id: string) => routes.legal + '#' + id;
