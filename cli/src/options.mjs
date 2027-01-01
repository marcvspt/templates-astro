import { parseArgs } from 'node:util';
import { basename } from 'node:path';
import { astroProject, destination } from './destination.mjs';
import { confirm, input, menu } from './ui.mjs';
import { repository } from './repository.mjs';
import { licenseOptions, licenses } from './licenses.mjs';
import { rateOptions } from './rate-limit.mjs';

const adapters = ['netlify', 'vercel', 'cloudflare', 'node'];
const frameworks = ['react', 'preact', 'vue', 'svelte'];
export const endpoints = ['rss', 'sitemap', 'robots'];
const features = [...endpoints, 'open-graph', 'dark', 'content', 'mdx'];
const tools = ['node:test', 'vitest', 'check', 'eslint', 'prettier', 'playwright'];
const defaults = ['sitemap', 'robots', 'open-graph'];
const switches = ['static', 'server', ...frameworks, 'prefix', 'defaults', 'git', 'install',
  'no-git', 'no-install', 'no-agents', 'dry-run', 'help', 'self-hosted', 'rate-limit', 'no-rate-limit',
  'view-transitions', 'no-view-transitions'];
const fields = ['site', 'adapter', 'framework', 'i18n', 'features', 'tools', 'pnpm-version',
  'provider', 'repo', 'workflows', 'license', 'holder', 'rate-points', 'rate-window'];

export const help = [
  'pnpx @marcvspt/templates-astro [nombre|.] [opciones]',
  '  .                          Usar el proyecto Astro actual (se detecta sin nombre)',
  '  --static | --server        static por defecto. server requiere adaptador',
  '  --adapter none|' + adapters.join('|'),
  '  --framework none|' + frameworks.join('|') + ' (o --react, --vue, etc.)',
  '  --site https://example.org URL opcional. Por defecto https://example.com',
  '  --license ' + licenses.join('|'),
  '  --holder "Titular"         Requerido para MIT, BSD-3-Clause e ISC',
  '  --rate-limit               Activar rate-limiter-flexible en rutas bajo demanda',
  '  --rate-points 60           Peticiones por IP y por instancia',
  '  --rate-window 60           Ventana en segundos',
  '  --no-rate-limit            Omitir el limitador',
  '  --i18n es,en [--prefix]    Principal es en / o en /es/ con --prefix',
  '  --view-transitions         Activar ClientRouter con fundido breve',
  '  --no-view-transitions      Mantener navegación nativa (por defecto)',
  '  --features lista           ' + features.join(','),
  '                             Siempre incluye 404 y /legal/ por idioma en borrador.',
  '  --tools lista              ' + tools.join(','),
  '                             Solo TypeScript 7. check es manual. Revisa compatibilidad de eslint y svelte.',
  '  --provider github|gitlab|gitea|gogs|none',
  '  --repo URL                 Detectar la plataforma por HTTPS o SSH',
  '  --self-hosted              Usar una instancia propia',
  '  --workflows ci,security    Ambos por defecto. También ci, security o none',
  '  --no-agents                Omitir AGENTS.md',
  '  --git | --no-git           Inicializar Git',
  '  --install | --no-install   Instalar con pnpm',
  '  --pnpm-version x.y.z       Fijar la versión de pnpm del destino',
  '  --defaults                 Usar valores iniciales. Sobrescribir siempre requiere confirmación',
  '  --dry-run                  Mostrar el plan sin escribir ni instalar',
  '  --help, -h                 Mostrar esta ayuda',
  'Las listas separadas por comas sustituyen la selección inicial. Usa none para vaciarlas.',
].join('\n');

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function selection(raw, allowed) {
  const list = raw === 'none' ? [] : raw.split(',').map(item => item.trim());
  requireValue(list.every(item => allowed.includes(item)), 'Opciones válidas: ' + allowed.join(', ') + ', none');
  return [...new Set(list)];
}

export async function options(args) {
  const { values: v, positionals } = parseArgs({
    args, allowPositionals: true,
    options: {
      ...Object.fromEntries(switches.map(key => [key, { type: 'boolean' }])),
      ...Object.fromEntries(fields.map(key => [key, { type: 'string' }])),
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (v.help) return;
  const ask = !v.defaults && process.stdin.isTTY && process.stdout.isTTY;
  requireValue(positionals.length <= 1, 'Indica solamente el nombre del proyecto.');
  for (const [a, b] of [['static', 'server'], ['install', 'no-install'],
    ['view-transitions', 'no-view-transitions'], ['git', 'no-git']]) {
    requireValue(!(v[a] && v[b]), 'No combines --' + a + ' con --' + b + '.');
  }
  const folder = positionals[0] ?? (astroProject(process.cwd()) ? '.'
    : ask ? await input('Nombre del proyecto', 'my-project') : '');
  const name = folder === '.' ? basename(process.cwd()).toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '').replace(/^(?=\d)/, 'site-') : folder;
  requireValue(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) && name.length <= 100
    && !/^(con|prn|aux|nul|com\d|lpt\d|node_modules|favicon)$/.test(name),
  'Usa un nombre de carpeta en minúsculas, sin rutas, con letras, números y guiones.');
  const { root, existing } = destination(folder, v['dry-run']);
  if (existing) {
    console.log('Proyecto Astro detectado en ' + root + '. Se mostrará el plan antes de sobrescribir.');
    requireValue(!v.git && !v.install, 'En un proyecto existente, omite --git y --install. Instala después de revisar los cambios.');
  }
  const defaultSite = 'https://example.com';
  const site = new URL(v.site ?? (ask ? await input('URL pública (puedes dejarla en blanco)', defaultSite) : defaultSite));
  requireValue(['http:', 'https:'].includes(site.protocol) && site.href === site.origin + '/'
    && /^[a-z0-9.\-:\[\]]+$/.test(site.hostname),
    'Usa un origen HTTP(S) sin credenciales, rutas ni parámetros.');
  const output = v.server ? 'server' : v.static || !ask ? 'static'
    : await menu('Renderizado (si aún no lo sabes, pulsa Enter para usar static)', ['static', 'server']);
  const choices = output === 'server' ? adapters : ['none', ...adapters];
  const adapter = v.adapter ?? (ask ? await menu('Adaptador', choices) : 'none');
  requireValue(choices.includes(adapter), 'Elige un adaptador para ' + output + ': ' + choices.join(', '));
  const rateLimit = await rateOptions(v, ask, adapter);
  const languages = v.i18n ?? (ask && await confirm('¿Usar i18n?')
    ? await input('Idiomas separados por comas, principal primero', 'es,en') : undefined);
  const locales = languages === undefined ? [] : languages.split(',').map(code => code.trim().toLowerCase());
  requireValue(languages === undefined || (locales.length >= 2 && locales.length <= 20
    && locales.every(code => /^[a-z]{2,3}(-[a-z]{2})?$/.test(code) && Intl.getCanonicalLocales(code).length)
    && new Set(locales).size === locales.length), 'Indica entre 2 y 20 idiomas distintos, por ejemplo es,en.');
  requireValue(!v.prefix || locales.length, '--prefix requiere --i18n.');
  const prefix = v.prefix || Boolean(locales.length && ask && await confirm(
    `¿Usar /${locales[0]}/ en lugar de / para el idioma principal (${locales[0]})?`));
  const short = frameworks.filter(key => v[key]);
  requireValue(short.length + Number(v.framework !== undefined) <= 1, 'Elige un solo framework.');
  const framework = v.framework ?? short[0] ?? (ask ? await menu('Componentes', ['none', ...frameworks]) : 'none');
  requireValue(['none', ...frameworks].includes(framework), 'Framework desconocido.');
  const choose = async (key, label, items, initial) => v[key] !== undefined
    ? selection(v[key], items) : ask ? menu(label, items, initial) : [...initial];
  // Las invocaciones anteriores podían incluir 404 entre las opciones.
  const extras = v.features === undefined
    ? await choose('features', 'Características (404 y aviso legal en borrador incluidos)', features, defaults)
    : selection(v.features, [...features, '404']).filter(item => item !== '404');
  const viewTransitions = Boolean(v['view-transitions'] || (!v['no-view-transitions'] && ask
    && await confirm('¿Activar View Transitions con ClientRouter de Astro (fundido breve entre páginas)?')));
  const dev = v.tools === undefined && ask
    ? await menu('Desarrollo', tools.slice(2), [])
    : await choose('tools', 'Desarrollo', tools, ['node:test']);
  if (v.tools === undefined && ask) {
    const runner = await menu('Pruebas unitarias', ['node:test', 'vitest', 'none']);
    if (runner !== 'none') dev.unshift(runner);
  }
  requireValue(!(dev.includes('node:test') && dev.includes('vitest')), 'Elige un solo ejecutor de pruebas unitarias.');
  const agents = !v['no-agents'] && (!ask || await confirm('¿Generar AGENTS.md?', true));
  const license = await licenseOptions(v, ask);
  const repo = await repository(v, ask, choose);
  const git = !existing && !v['no-git'] && (v.git || (ask && await confirm('¿Inicializar Git?', true)));
  const install = !existing && !v['no-install'] && (v.install || (ask && await confirm('¿Instalar dependencias?', true)));
  return { name, root, existing, site: site.origin, output, adapter, locales, prefix, framework, extras, viewTransitions, dev,
    ...repo, ...license, rateLimit, agents, git, install, dry: v['dry-run'], pnpm: v['pnpm-version'], ask };
}
