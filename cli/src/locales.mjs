import { json } from './config.mjs';

const copy = {
  es: ['Inicio', 'Navegación principal', 'Saltar al contenido', 'Página no encontrada', 'La página que buscas no está disponible.', 'Volver al inicio', 'Recursos externos', 'Sitio web de ', 'Idiomas'],
  en: ['Home', 'Main navigation', 'Skip to content', 'Page not found', 'The requested page is unavailable.', 'Back to home', 'External resources', 'Website of ', 'Languages'],
  fr: ['Accueil', 'Navigation principale', 'Aller au contenu', 'Page introuvable', 'La page demandée est indisponible.', "Retour à l’accueil", 'Ressources externes', 'Site de ', 'Langues'],
  pt: ['Início', 'Navegação principal', 'Ir para o conteúdo', 'Página não encontrada', 'A página solicitada não está disponível.', 'Voltar ao início', 'Recursos externos', 'Site de ', 'Idiomas'],
  de: ['Startseite', 'Hauptnavigation', 'Zum Inhalt', 'Seite nicht gefunden', 'Die angeforderte Seite ist nicht verfügbar.', 'Zur Startseite', 'Externe Ressourcen', 'Website von ', 'Sprachen'],
};

export function routesFor({ locales, prefix }) {
  return (locales.length ? locales : ['es']).map((code, index) => ({
    code, href: index || prefix ? '/' + code + '/' : '/',
  }));
}

function dictionary(name, code) {
  const language = code.split('-')[0];
  const [home, primaryLabel, skip, title, description, backHome, resourcesLabel, intro, languages] = copy[language] ?? copy.es;
  const data = {
    site: { name, description: intro + name },
    navigation: { home, primaryLabel, skip, languages },
    pages: { Home: { title: home, description: intro + name }, NotFound: { title, description } },
    home: { heading: name, description: intro + name },
    footer: { resourcesLabel },
    notFound: { code: '404', heading: title, description, backHome },
    errors: { siteRequired: 'Define site en astro.config.mjs.' },
  };
  const note = Object.hasOwn(copy, language) ? '' : '// Traducción pendiente. Texto inicial en español.\n';
  return note + 'export const TEXTS_GENERAL = ' + json(data).trim()
    .replace(/"([a-zA-Z]+)":/g, '$1:').replaceAll('"', "'")
    .replace('footer: {', 'footer: {\n    copyright: (year: number, name: string) => `© ${year} ${name}`,')
    + ' as const;\n';
}

export function localize(files, o, routes) {
  const first = routes[0];
  const legalPage = files['src/pages/legal.astro'];
  delete files['src/pages/legal.astro'];
  const dictionaries = new Set(['es']);
  const entries = routes.map(({ code, href }) => {
    files['src/pages' + href + 'legal.astro'] = legalPage;
    const lang = code.split('-')[0];
    const known = Object.hasOwn(copy, lang);
    const key = known ? lang : 'es';
    dictionaries.add(key);
    return "  '" + code + "': notice(" + key + (known ? '' : ', false') + '),';
  });
  files['src/lib/legal.ts'] = [...dictionaries].filter(key => key !== 'es')
    .map(key => "import " + key + " from './legal/" + key + ".ts';\n").join('')
    + files['src/lib/legal.ts'].replace('  es: notice(es),', entries.join('\n'))
      .replace('viewTransitions: false', 'viewTransitions: ' + Boolean(o.viewTransitions))
      .replace('dark: false', 'dark: ' + o.extras.includes('dark'))
      .replace('windowSeconds: 0', 'windowSeconds: ' + (o.rateLimit?.duration ?? 0));
  for (const key of Object.keys(copy)) {
    if (!dictionaries.has(key)) delete files['src/lib/legal/' + key + '.ts'];
  }
  files['scripts/legal.mjs'] = files['scripts/legal.mjs'].replace("['es']", JSON.stringify(routes.map(r => r.code)));

  files['src/lib/links.ts'] = "import type { LinkItem } from '@/lib/types/site.ts';\n\nexport const EXTERNAL_RESOURCES: LinkItem[] = [];\n";
  files['src/lib/navigation.ts'] = files['src/lib/navigation.ts'].replace("href: '/'", "href: '" + first.href + "'");
  if (!o.locales.length) {
    files['src/lib/texts.ts'] = files['src/lib/texts.ts']
      .replace(/^\/\/ Sustituir .*\n/m, '').replaceAll(/\{\{(PROJECT_NAME|HOME_HEADING)\}\}/g, o.name)
      .replaceAll(/\{\{[A-Z_]+\}\}/g, 'Sitio web de ' + o.name);
    return;
  }

  const imports = [];
  for (const [i, { code, href }] of routes.entries()) {
    files['src/lib/locales/' + code + '.ts'] = dictionary(o.name, code);
    imports.push("import { TEXTS_GENERAL as texts" + i + " } from '@/lib/locales/" + code + ".ts';");
    files['src/pages' + href + 'index.astro'] = files['src/pages/index.astro'];
  }
  files['src/lib/texts.ts'] = "import { TEXTS_GENERAL as defaultTexts } from '@/lib/locales/" + first.code + ".ts';\n\nexport const TEXTS_GENERAL = defaultTexts;\n";
  files['src/lib/site.ts'] = files['src/lib/site.ts'].replace(/export const SITE_LOCALE[\s\S]+$/, '');
  files['src/lib/navigation.ts'] = imports.join('\n') + '\n' + files['src/lib/navigation.ts']
    .replace('export const MAIN_NAVIGATION: LinkItem[] = [SITE_PAGES.Home];', '')
    .replace('LinkItem, SitePage', 'SitePage').trimEnd() + `

export const LANGUAGES = [
${routes.map(({ code, href }, i) => "  { code: '" + code + "', href: '" + href + "', texts: texts" + i + " },").join('\n')}
] as const;

export function localize(path: string) {
  const current = LANGUAGES.find(({ href }) => href !== '/' && (path + '/').startsWith(href)) ?? LANGUAGES[0];
  const texts = current.texts;
  const home = { ...SITE_PAGES.Home, ...texts.pages.Home, href: current.href, label: texts.navigation.home };
  return {
    TEXTS_GENERAL: texts,
    SITE_DATA: texts.site,
    SITE_LOCALE: { html: current.code },
    SITE_PAGES: { Home: home },
    MAIN_NAVIGATION: [home],
  };
}
`;
  for (const [path, source] of Object.entries(files)) {
    if (!path.endsWith('.astro')) continue;
    const fields = [];
    let page = source.replace(/^import \{ (.+) \} from '@\/lib\/(navigation|texts|site)\.ts';\n/gm, (_, names) => {
      fields.push(names);
      return '';
    });
    if (!fields.length) continue;
    const selector = path.endsWith('Header.astro') || path.endsWith('BaseLayout.astro');
    const names = selector ? 'LANGUAGES, localize' : 'localize';
    page = page.replace('---\n', "---\nimport { " + names + " } from '@/lib/navigation.ts';\n");
    page = page.replace(/^(---\n(?:import .*\n)+)/, '$1\nconst { ' + fields.join(', ') + ' } = localize(Astro.url.pathname);\n');
    if (path.endsWith('Header.astro')) {
      page = page.replace('    </nav>', `    </nav>
    <details data-languages open class="w-full sm:w-auto">
      <summary class="cursor-pointer list-none p-2 sm:hidden" aria-label={TEXTS_GENERAL.navigation.languages}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path d="M2 5h20M2 12h20M2 19h20" />
        </svg>
      </summary>
      <nav aria-label={TEXTS_GENERAL.navigation.languages} class="flex flex-wrap gap-4 py-2">
        {LANGUAGES.map(({ code, href }) => (
          <a class="text-link" data-legal-language={onLegal || undefined} href={onLegal ? legalPath(href) : publicPath(href)} hreflang={code} lang={code}
            aria-current={href === SITE_PAGES.Home.href ? 'true' : undefined}>
            {new Intl.DisplayNames([code], { type: 'language' }).of(code)}
          </a>
        ))}
      </nav>
    </details>
    <script>
      import { sections } from '@/lib/legal.ts';
      const currentMenu = () => document.querySelector<HTMLDetailsElement>('[data-languages]');
      const desktop = matchMedia('(min-width: 40rem)');
      function resize() {
        const menu = currentMenu();
        if (menu) menu.open = desktop.matches;
      }
      resize();
      desktop.addEventListener('change', resize);
      document.addEventListener('keydown', event => {
        const menu = currentMenu();
        if (menu?.open && !desktop.matches && event.key === 'Escape') {
          menu.open = false;
          menu.querySelector('summary')?.focus();
        }
      });
      function syncFragment() {
        const anchors = document.querySelectorAll<HTMLAnchorElement>('[data-legal-language]');
        const hash = location.hash;
        for (const link of anchors) link.hash = sections.some(id => '#' + id === hash) ? hash : '';
      }
      syncFragment();
      window.addEventListener('hashchange', syncFragment);${o.viewTransitions ? `
      document.addEventListener('astro:after-swap', resize);
      document.addEventListener('astro:page-load', syncFragment);` : ''}
    </script>`);
    }
    if (path.endsWith('BaseLayout.astro')) {
      page = page.replace('  </head>', `    {!noindex && (onLegal || LANGUAGES.some(({ href }) => publicPath(href) === Astro.url.pathname)) &&
      LANGUAGES.map(({ code, href }) => (
        <link rel="alternate" hreflang={code} href={new URL(onLegal ? legalPath(href) : publicPath(href), canonicalURL).href} />
      ))}
  </head>`);
    }
    page = page.replace('localize(Astro.url.pathname)', 'localize(localPath(Astro.url.pathname))');
    if (!page.includes('import { publicPath, localPath }')) {
      page = page.replace('---\n', "---\nimport { localPath } from '@/lib/routes.ts';\n");
    }
    if (selector) {
      page = page.replace('---\n', "---\nimport { isLegal, legalPath } from '@/lib/routes.ts';\n")
        .replace('\n---\n', "\nconst onLegal = LANGUAGES.some(({ href }) => isLegal(Astro.url.pathname, href));\n---\n");
    }
    files[path] = page;
  }
  if (o.prefix) {
    files['src/pages/index.astro'] = "---\nimport { publicPath } from '@/lib/routes.ts';\nreturn Astro.redirect(publicPath('" + first.href + "'));\n---\n";
    if (o.extras.includes('content')) {
      files['src/pages' + first.href + 'posts/[id].astro'] = files['src/pages/posts/[id].astro'];
      delete files['src/pages/posts/[id].astro'];
      if (o.extras.includes('rss')) {
        files['src/pages/rss.xml.ts'] = files['src/pages/rss.xml.ts'].replace("'/posts/'", "'" + first.href + "posts/'");
      }
    }
  }
}
