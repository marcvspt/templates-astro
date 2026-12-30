import { templates } from './sources.mjs';
import { configure, json, orderManifest } from './config.mjs';
import { platformName } from './repository.mjs';
import { features } from './features.mjs';
import { localize, routesFor } from './locales.mjs';
import { workflowGuide, workflows } from './workflows.mjs';
import { licenseGuide } from './licenses.mjs';
import { rateGuide } from './rate-limit.mjs';

function documents(files, o, pkg, routes) {
  const { name, extras, framework, output, adapter, agents } = o;
  const rendering = output === 'static' ? 'static, páginas prerenderizadas' : 'server, portadas bajo demanda';
  const ui = framework === 'none' ? 'Astro sin framework de cliente' : 'Astro con ' + framework;
  const setup = 'Salida ' + rendering + ', adaptador ' + (adapter === 'none' ? 'no configurado' : adapter)
    + (adapter === 'node' ? ' standalone' : '');
  const tsVersion = pkg.devDependencies.typescript;
  const purposes = {
    dev: 'Desarrollo local', build: 'Compilación de producción', preview: 'Vista previa del build',
    start: 'Servidor Node standalone tras compilar', check: 'Comprobación de tipos',
    lint: 'Analizar src sin cambios', 'lint:fix': 'Aplicar correcciones en src',
    format: 'Formatear src', 'format:check': 'Revisar el formato de src sin escribir',
    test: 'Pruebas de tests/unit/', 'test:site': 'Revisar dist/ tras compilar con tests/site/',
    'test:e2e': 'Playwright en tests/e2e/ contra el servidor de desarrollo', astro: 'CLI de Astro',
  };
  const scripts = Object.entries(pkg.scripts)
    .map(([key, command]) => '- `pnpm run ' + key + '` — ' + (purposes[key] ?? command)).join('\n');
  function take(key) {
    const path = 'markdown/' + key + '.base.md';
    const value = files[path].replace(/<!--[^]*?-->\n+/g, '').replaceAll('.base.md', '.md');
    delete files[path];
    return value;
  }
  const instructions = take('AGENTS');
  const contributing = take('CONTRIBUTING');
  const readme = take('README');
  function section(title) {
    const value = readme.split(/(?=^#{2,3} )/m).find(part => part.startsWith(title + '\n'));
    if (!value) throw new Error('Falta la sección ' + title + ' en la plantilla README.');
    return value.trim();
  }
  const agentLink = '[AGENTS.md](AGENTS.md)';
  if (agents) {
    const start = instructions.indexOf('## Preparación de un proyecto con lo mínimo\n');
    const end = instructions.indexOf('## Responsabilidades y comandos\n');
    if (start < 0 || end <= start) throw new Error('Revisa las secciones de AGENTS.md.');
    files['AGENTS.md'] = instructions.slice(0, start) + `## Contexto de ${name}

- ${pkg.description}. ${setup}. ${ui}.
- Idiomas y portadas: ${routes.map(route => route.code + ' → ' + route.href).join(', ')}.
- Rutas del proyecto: ${Object.keys(files).filter(path => path.startsWith('src/pages/')).sort().join(', ')}.
- Node ${pkg.engines.node}, ${pkg.packageManager} y TypeScript ${tsVersion}.
- Opciones: ${extras.join(', ') || 'ninguna'}. Herramientas: ${o.dev.join(', ') || 'ninguna'}.
- Plataforma: ${platformName(o)}. Controles previos al despliegue: ${o.workflows.join(', ') || 'sin automatizar'}. Mantenerlos sincronizados con los scripts del proyecto.
- Scripts disponibles: ${Object.keys(pkg.scripts).join(', ')}. Las reglas siguientes para ampliaciones solo se aplican al incorporar cada capacidad.
- Licencia: ${o.license}. Límites de solicitudes: ${o.rateLimit ? 'rate-limiter-flexible en src/middleware.ts' : 'sin configurar'}.
- Sin servicios privados ni despliegue confirmado. Consulta los comandos en README.md.

` + instructions.slice(end);
  }
  files['CONTRIBUTING.md'] = agents ? contributing : contributing
    .replace('La organización del código, las convenciones técnicas y las responsabilidades de la IA se describen en ' + agentLink,
      'Consulta la configuración en [README.md](README.md)')
    .replace(' y las convenciones vigentes en `AGENTS.md`', '')
    .replace(' y `AGENTS.md`', '')
    .replace(/^- `AGENTS\.md`:.*\n/gm, '');
  const overview = [
    '# ' + name, '', pkg.description + '. ' + setup + '. ' + ui + '.', '',
    'Origen configurado en `astro.config.mjs`: ' + o.site + '.',
    ...(o.site === 'https://example.com' ? ['Sustituye el dominio de ejemplo antes de publicar.'] : []),
    '', '## Desarrollo', '', 'Usa Node ' + pkg.engines.node + ', pnpm ' + o.pnpm + ' y TypeScript ' + tsVersion + '.',
    '', section('### Compatibilidad de TypeScript'),
    ...(pkg.scripts.check ? ['> El script `check` se incluyó por petición explícita. Queda fuera de CI hasta que confirmes la compatibilidad y lo actives manualmente.'] : []),
    ...(pkg.scripts.lint || framework === 'svelte'
      ? ['> Revisa los requisitos de TypeScript de las integraciones elegidas antes de instalar. El parser de ESLint y la integración Svelte de referencia excluyen TS7.'] : []),
    '',
    '### Comandos disponibles', '', 'Ejecuta `pnpm install` desde la raíz y conserva el lockfile generado.', '', scripts,
    ...(pkg.scripts['test:e2e'] ? ['', 'Antes de la prueba de navegador ejecuta `pnpm exec playwright install chromium`.'] : []),
    '', section('### Variables de entorno'),
    '', section('### Skills del proyecto'),
    '', section('### Pruebas'),
    ...(pkg.scripts.test ? ['', 'Ejecuta `pnpm run test` con ' + (o.dev.includes('node:test') ? '`node:test`.' : 'Vitest.')]
      : ['', 'Aún no hay un script de pruebas unitarias configurado.']),
    '', '## Contenido', '', 'Portadas: ' + routes.map(route => route.href).join(', ') + '.',
    o.locales.length ? 'Edita los diccionarios de `src/lib/locales/`. Revisa las traducciones antes de publicar.'
      : 'Edita los textos en `src/lib/texts.ts`.',
    'Identidad en `src/lib/site.ts`, navegación en `src/lib/navigation.ts` y enlaces en `src/lib/links.ts`.',
    'Tailwind CSS y paleta en `src/styles/global.css`.',
    ...extras.map(item => '- ' + ({
      sitemap: 'Mapa del sitio en `/sitemap-index.xml`. Revisa la cobertura de rutas nuevas.',
      robots: '`/robots.txt` permite el rastreo público.',
      rss: 'Feed en `/rss.xml` con ' + (extras.includes('content') ? 'las publicaciones.' : 'una entrada inicial de portada.'),
      content: 'Publicaciones en `src/content/posts/`. Ejemplo en `' + routes[0].href + 'posts/welcome/`.',
      dark: 'Tema oscuro según las preferencias del sistema.',
      'open-graph': 'Metadatos Open Graph en el layout.', mdx: 'Integración MDX.',
    })[item]),
    '', section('### Navegación móvil'),
    '', section('### Licencia en el pie de página'),
    '', section('## Imágenes y SEO'),
    ...rateGuide(o),
    ...workflowGuide(o, pkg),
    '', '## Verificación', '', 'Ejecuta `pnpm run build` y revisa las rutas, metadatos, teclado y vista móvil.',
    ...(pkg.scripts.start ? ['Para Node standalone, ejecuta `pnpm run start` tras el build. Configura HOST y PORT según el entorno.'] : []),
    'Despliegue pendiente de definir.', '',
    agents ? section('## Colaboración')
      : '## Colaboración\n\nConsulta [CONTRIBUTING.md](CONTRIBUTING.md) para contribuciones y commits.',
    '',
    '## Licencia', '', licenseGuide(o.license), '',
  ];
  files['README.md'] = overview.join('\n');
}

function prepare(o) {
  const files = templates();
  const routes = routesFor(o);
  const pkg = configure(files, o, routes);
  features(files, o);
  localize(files, o, routes);
  workflows(files, o, pkg, routes);
  return { files, routes, pkg };
}

export function project(o) {
  return finalize(o, prepare(o));
}

export async function currentProject(o, request = fetch) {
  const plan = prepare(o);
  const { dependencies, devDependencies } = plan.pkg;
  const tasks = [dependencies, devDependencies].flatMap(group => Object.keys(group).map(async name => {
    const url = 'https://registry.npmjs.org/' + name + '/latest';
    try {
      const response = await request(url, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const meta = await response.json();
      if (meta.name !== name || typeof meta.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(meta.version)
        || meta.deprecated) throw new Error('versión estable no válida o retirada');
      if (name === 'typescript' && !meta.version.startsWith('7.')) {
        throw new Error('la versión publicada como latest queda fuera de TypeScript 7');
      }
      group[name] = meta.version;
    } catch (error) {
      throw new Error('No se pudo validar ' + name + ' en npm. ' + error.message);
    }
  }));
  await Promise.all(tasks);
  return finalize(o, plan);
}

function finalize(o, { files, routes, pkg }) {
  const manifest = orderManifest(pkg);
  files['package.json'] = json(manifest);
  documents(files, o, manifest, routes);
  for (const [path, content] of Object.entries(files)) {
    if (/\{\{[A-Z_]+\}\}|\.base\.md/.test(content)
      || (path.endsWith('.md') && /\{\{|<!-- PLANTILLA|^## Preparación/m.test(content))) {
      throw new Error('Referencia pendiente en ' + path);
    }
    files[path] = content.trimEnd() + '\n';
  }
  return files;
}
