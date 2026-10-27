// Copy propio del sitio: UI, accesibilidad, metadatos y mensajes.
// Sustituir {{...}} antes de publicar. Las URL e IDs se definen en otros módulos.
export const TEXTS_GENERAL = {
  site: {
    name: '{{PROJECT_NAME}}',
    description: '{{PROJECT_DESCRIPTION}}',
  },
  navigation: {
    home: 'Inicio',
    primaryLabel: 'Navegación principal',
    skip: 'Saltar al contenido',
  },
  pages: {
    Home: {
      title: 'Inicio',
      description: '{{HOME_META_DESCRIPTION}}',
    },
    NotFound: {
      title: 'Página no encontrada',
      description: 'La página que buscas no está disponible.',
    },
  },
  home: {
    heading: '{{HOME_HEADING}}',
    description: '{{HOME_DESCRIPTION}}',
  },
  links: {
    repository: 'Repositorio',
  },
  footer: {
    copyright: (year: number, name: string) => `© ${year} ${name}`,
    resourcesLabel: 'Recursos externos',
  },
  notFound: {
    code: '404',
    heading: 'Página no encontrada',
    description: 'Revisa la dirección o vuelve al inicio.',
    backHome: 'Volver al inicio',
  },
  errors: {
    siteRequired: 'Define site en astro.config.mjs para generar las URL públicas.',
  },
} as const;
