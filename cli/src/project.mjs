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
    'legal:check': 'Validar avisos antes de publicar',
    ci: 'Ejecutar la integración continua local', security: 'Auditar dependencias, código y secretos',
    dev: 'Desarrollo local', build: 'Compilación de producción', preview: 'Vista previa del build',
    start: 'Servidor Node standalone tras compilar', check: 'Comprobación de tipos',
    lint: 'Analizar src sin cambios', 'lint:fix': 'Aplicar correcciones en src',
    format: 'Formatear src', 'format:check': 'Revisar el formato de src sin escribir',
    test: 'Pruebas de tests/unit/ sin compilar', 'test:site': 'Revisar dist/ tras compilar con tests/site/',
    'test:e2e': 'Playwright en tests/e2e/ contra el servidor de desarrollo', astro: 'CLI de Astro',
  };
  const requirements = {
    'legal:check': 'Origen y avisos aprobados en todos los idiomas. No modifica archivos',
    ci: 'Instala con lockfile congelado y compila', security: 'Lockfile, Git inicializado y Docker en ejecución',
    preview: 'Build previo y adaptador compatible', start: 'Build de servidor y entorno de producción',
    'test:site': 'Build estático actualizado', 'test:e2e': 'Chromium instalado y puerto 4321 libre',
    check: 'Revisar compatibilidad con TypeScript 7', 'lint:fix': 'Modifica archivos locales',
    format: 'Modifica archivos locales', build: 'Genera la salida del adaptador o dist/',
    dev: 'Inicia el servidor local', astro: 'Efectos según subcomando',
  };
  const scripts = Object.entries(pkg.scripts)
    .map(([key, command]) => '| `pnpm run ' + key + '` | ' + (purposes[key] ?? command)
      + ' | ' + (requirements[key] ?? 'Dependencias instaladas') + ' |').join('\n');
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
  if (agents) {
    const start = instructions.indexOf('## Contexto del proyecto\n');
    const end = instructions.indexOf('## Antes de editar\n');
    if (start < 0 || end <= start) throw new Error('Revisa las secciones de AGENTS.md.');
    files['AGENTS.md'] = instructions.slice(0, start) + `## Contexto del proyecto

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
    .replace(/^Consulta .*\[AGENTS\.md\]\(AGENTS\.md\)\.\n\n/m, '')
    .replace(/^- `AGENTS\.md`:.*\n/m, '');
  const environment = section('## Variables de entorno');
  const nodeRuntime = '| `HOST` | Interfaz de escucha | Opcional | Servidor | Node standalone |\n'
    + '| `PORT` | Puerto de escucha | Opcional | Servidor | Node standalone |';
  const overview = [
    '# ' + name, '', pkg.description + '.', '',
    '## Qué puedes hacer', '', 'Consulta la portada y vuelve al inicio desde la página de error.',
    ...(extras.includes('content') ? ['Lee la publicación en `' + routes[0].href + 'posts/welcome/`.'] : []),
    '', '## Cómo empezar', '', 'Abre la dirección del sitio y visita estas portadas: '
      + routes.map(route => route.code + ' → `' + route.href + '`').join(', ') + '.',
    '', '## Tecnologías y arquitectura', '', setup + '. ' + ui + '. TypeScript estricto y Tailwind CSS mediante Vite.',
    'Origen configurado en `astro.config.mjs`: ' + o.site + '.',
    ...(o.site === 'https://example.com' ? ['Sustituye el dominio de ejemplo antes de publicar.'] : []),
    '', '## Desarrollo local', '', 'Usa Node ' + pkg.engines.node + ', ' + pkg.packageManager + ' y TypeScript ' + tsVersion + '.',
    'Revisa [el entorno](#variables-de-entorno). El propietario ejecuta `pnpm install` desde la raíz, conserva `pnpm-lock.yaml` y arranca con `pnpm run dev`.',
    '', section('### Compatibilidad de TypeScript'),
    ...(pkg.scripts.check ? ['> El script `check` se incluyó por petición explícita. Queda fuera de CI hasta que confirmes la compatibilidad y lo actives manualmente.'] : []),
    ...(pkg.scripts.lint || framework === 'svelte'
      ? ['> Revisa los requisitos de TypeScript de las integraciones elegidas antes de instalar. El parser de ESLint y la integración Svelte de referencia excluyen TS7.'] : []),
    '', section('### Skills del proyecto'),
    '', pkg.scripts.start ? environment.replace(/^(\| `NODE_ENV`.*)$/m, '$1\n' + nodeRuntime) : environment,
    '', '## Comandos', '', '| Comando | Finalidad | Requisitos y efectos |', '| --- | --- | --- |',
    '| `pnpm install` | Instalar dependencias | Actualiza el lockfile local |', scripts,
    ...(pkg.scripts['test:e2e'] ? ['', 'Antes de la prueba de navegador ejecuta `pnpm exec playwright install chromium`.'] : []),
    '', '## Organización del proyecto', '',
    '```text', 'src/pages/              Portadas, 404 y rutas del sitio',
    'src/components/         Componentes compartidos', 'src/layouts/            Estructura HTML',
    'src/lib/                Configuración y textos', 'src/styles/global.css   Estilos y paleta',
    ...(Object.keys(files).some(path => path.startsWith('tests/')) ? ['tests/                  Pruebas del proyecto'] : []),
    '```', '',
    o.locales.length ? 'Edita los diccionarios de `src/lib/locales/`. Revisa las traducciones antes de publicar.'
      : 'Edita los textos en `src/lib/texts.ts`.',
    'Identidad en `src/lib/site.ts`, navegación en `src/lib/navigation.ts` y enlaces en `src/lib/links.ts`.',
    ...(extras.includes('content') ? ['Publicaciones en `src/content/posts/`.'] : []),
    ...(extras.includes('dark') ? ['Tema oscuro según las preferencias del sistema.'] : []),
    ...(extras.includes('mdx') ? ['Integración MDX habilitada.'] : []),
    ...(o.viewTransitions ? ['', '### Transiciones de página', '',
      'El layout usa `ClientRouter` de Astro con fundido de 160 ms, sin precarga automática. Con movimiento reducido o sin soporte de la API, cambia el contenido sin animación. Sin JavaScript se conservan los enlaces normales. Revisa el uso del historial y de `sessionStorage` para restaurar el desplazamiento en la versión instalada.',
      'Inicializa los controles en `astro:page-load` y limpia los recursos de cada página en `astro:before-swap`. Evita duplicar listeners. Verifica anclas, foco, historial y menú móvil tras varias navegaciones.'] : []),
    '', section('### Navegación móvil'), '', section('### Licencia en el pie de página'),
    '', '## Seguridad y privacidad', '', 'Mantén las credenciales fuera del navegador, del repositorio y de los registros.',
    '', section('### Revisión legal'),
    ...rateGuide(o),
    '', section('### Si el proyecto incorpora Turso'),
    '', '## SEO y rastreo', '',
    'Revisa la canónica de cada portada. Los recursos de rastreo se configuran por separado.',
    ...extras.filter(item => ['sitemap', 'robots', 'rss', 'open-graph'].includes(item)).map(item => '- ' + ({
      sitemap: 'Mapa del sitio en `/sitemap-index.xml`. Revisa la cobertura de rutas nuevas.',
      robots: '`/robots.txt` permite el rastreo público.',
      rss: 'Feed en `/rss.xml` con ' + (extras.includes('content') ? 'las publicaciones.' : 'una entrada inicial de portada.'),
      'open-graph': 'Metadatos Open Graph en el layout.',
    })[item]),
    '', section('### Imágenes y SEO'),
    '', '## Verificación', '', 'Revisa las rutas, metadatos, teclado y vista móvil.',
    '', section('### Pruebas'),
    ...(pkg.scripts.test ? ['', 'Ejecuta `pnpm run test` antes del build con ' + (o.dev.includes('node:test') ? '`node:test`.' : 'Vitest.')]
      : ['', 'Aún no hay un script de pruebas unitarias configurado.']),
    'Compila con `pnpm run build`.',
    ...(pkg.scripts['test:site'] ? ['Después del build ejecuta `pnpm run test:site`.'] : []),
    ...(pkg.scripts['test:e2e'] ? ['Ejecuta `pnpm run test:e2e` por separado contra el servidor de desarrollo.'] : []),
    ...workflowGuide(o, pkg),
    '', '## Despliegue', '', 'Alojamiento pendiente de confirmar.',
    ...(pkg.scripts.start ? ['Para Node standalone, ejecuta `pnpm run start` tras el build. Configura HOST y PORT según el entorno.']
      : adapter === 'none' ? ['Sirve el contenido de `dist/` tras compilar.'] : ['Comprueba la salida y el runtime del adaptador ' + adapter + '.']),
    '', section('## Solución de problemas'), '',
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
