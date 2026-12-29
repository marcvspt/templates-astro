import { platformName } from './repository.mjs';

function siteChecks(files, pkg, routes, extras) {
  pkg.scripts['test:site'] = 'node --test "tests/site/**/*.test.mjs"';
  const endpoints = { robots: 'robots.txt', sitemap: 'sitemap-index.xml', rss: 'rss.xml' };
  const expected = extras.filter(key => Object.hasOwn(endpoints, key)).map(key => endpoints[key]);
  files['tests/site/site.test.mjs'] = `import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

for (const { href, code } of ${JSON.stringify(routes)}) {
  test('portada compilada ' + href, async () => {
    const html = await readFile('dist' + href + 'index.html', 'utf8');
    assert.equal(html.match(/<h1\\b/gi)?.length, 1);
    const language = html.match(/<html\\b[^>]*\\blang=["']?([^"'\\s>]+)/i)?.[1];
    assert.equal(language?.toLowerCase(), code);
    const links = html.match(/<link\\b[^>]*>/gi) ?? [];
    const canonical = links.find(tag => /\\brel=["']?canonical\\b/i.test(tag));
    const url = canonical?.match(/\\bhref=["']?([^"'\\s>]+)/i)?.[1];
    assert.ok(url, 'Falta la URL canónica');
    const path = new URL(url).pathname;
    assert.equal(path.endsWith('/') ? path : path + '/', href);
    assert.equal(links.some(tag => tag.includes('/sitemap-index.xml')), ${extras.includes('sitemap')});
    assert.equal(links.some(tag => tag.includes('/rss.xml')), ${extras.includes('rss')});
    assert.match(html, /<main\\b[^>]*id=["']?main-content\\b/i);
  });
}

for (const file of ${JSON.stringify(expected)}) {
  test('recurso generado ' + file, async () => {
    const body = await readFile('dist/' + file, 'utf8');
    assert.ok(body.trim().length > 0);
    if (file === 'robots.txt') assert.equal(body.includes('Sitemap:'), ${extras.includes('sitemap')});
    if (file === 'sitemap-index.xml') assert.match(body, /<sitemapindex\\b/);
    if (file === 'rss.xml') assert.match(body, /<rss\\b/);
  });
}
`;
}

function commands(scripts) {
  const run = names => names.filter(name => Object.hasOwn(scripts, name)).map(name => 'pnpm run ' + name);
  return [
    // Astro Check aún excluye TS 7. Mantener la opción manual fuera de integridad.
    ...run(['lint', 'test', 'build', 'test:site']),
    ...(scripts['test:e2e'] ? ['pnpm exec playwright install --with-deps chromium', 'pnpm run test:e2e'] : []),
  ];
}

function actions(files, o, steps, templates) {
  for (const key of o.workflows) {
    let yaml = templates[key];
    if (key === 'ci') {
      const build = '      - run: pnpm run build';
      if (!yaml.includes(build)) throw new Error('Falta el paso de build en workflows/ci.yml.');
      yaml = yaml.replace(build, steps.map(cmd => '      - run: ' + cmd).join('\n'));
    }
    if (o.provider === 'gitea') {
      // El runner local debe tener montado el espacio de trabajo en la misma ruta que Docker.
      yaml = yaml.replace('          cache: pnpm\n', '').replaceAll('$GITHUB_WORKSPACE', '$PWD')
        .replaceAll('$GITHUB_SHA', '$(git rev-parse HEAD)');
    }
    files['.' + o.provider + '/workflows/' + key + '.yml'] = yaml;
  }
}

// GitLab y Drone ejecutan las imágenes directamente, sin acceso al socket de Docker.
function containerJobs(o, steps) {
  const node = 'node:26-bookworm';
  const setup = 'corepack enable';
  const jobs = [];
  if (o.workflows.includes('security')) {
    jobs.push(
      ['dependencies', node, [setup, 'pnpm audit --audit-level high']],
      ['code', 'ghcr.io/bearer/bearer:2.1.3-amd64',
        ['bearer scan . --no-extract --disable-version-check']],
      ['secrets', 'ghcr.io/trufflesecurity/trufflehog:3.101.0', [
        'export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=safe.directory GIT_CONFIG_VALUE_0="$PWD"',
        'trufflehog git "file://$PWD" --branch "$(git rev-parse HEAD)" --no-update --no-verification --fail --json > /dev/null',
      ]],
    );
  }
  if (o.workflows.includes('ci')) {
    jobs.push(['validate', node, [setup, 'pnpm install --frozen-lockfile', ...steps]]);
  }
  return jobs;
}

function containers(files, o, steps) {
  const gitlab = o.provider === 'gitlab';
  const lines = gitlab ? [
    'workflow:', '  rules:', '    - if: \'$CI_PIPELINE_SOURCE == "merge_request_event"\'',
    '    - if: \'$CI_PIPELINE_SOURCE == "push"\'',
    'stages: [verify]', 'variables:', '  GIT_DEPTH: "0"',
  ] : [
    'kind: pipeline', 'type: docker', 'name: verify',
    'trigger:', '  event: [push, pull_request]', 'steps:',
  ];
  for (const [name, image, scripts] of containerJobs(o, steps)) {
    if (gitlab) {
      lines.push('', name + ':', '  stage: verify', '  image:', '    name: ' + image,
        '    entrypoint: [""]', '  timeout: 15m', '  script:');
    } else {
      lines.push('  - name: ' + name, '    image: ' + image, '    commands:');
    }
    for (const cmd of scripts) lines.push((gitlab ? '    - ' : '      - ') + JSON.stringify(cmd));
  }
  files[gitlab ? '.gitlab-ci.yml' : '.drone.yml'] = lines.join('\n') + '\n';
}

export function workflows(files, o, pkg, routes) {
  const templates = {};
  for (const key of ['ci', 'security']) {
    const path = 'workflows/' + key + '.yml';
    templates[key] = files[path];
    delete files[path];
  }
  if (!o.workflows.length) return;
  if (o.workflows.includes('ci') && o.output === 'static' && o.adapter === 'none') {
    siteChecks(files, pkg, routes, o.extras);
  }
  const steps = commands(pkg.scripts);
  if (['github', 'gitea'].includes(o.provider)) actions(files, o, steps, templates);
  else containers(files, o, steps);
}

export function workflowGuide(o, pkg) {
  if (o.provider === 'none') return [];
  const lines = ['', '## Repositorio y despliegue', '', 'Plataforma: ' + platformName(o) + '.'];
  if (!o.workflows.length) return [...lines, 'Sin integración continua configurada.'];
  const paths = {
    github: 'GitHub Actions en `.github/workflows/`',
    gitlab: 'GitLab CI en `.gitlab-ci.yml`',
    gitea: 'Gitea Actions en `.gitea/workflows/`',
    gogs: 'Drone CI en `.drone.yml`. Conecta el repositorio con Drone y configura un runner Docker',
  };
  lines.push(paths[o.provider] + '.', 'Versiona `pnpm-lock.yaml` antes del primer envío.');
  if (o.workflows.includes('ci')) {
    lines.push('- Integridad: instalación con lockfile congelado y ' + commands(pkg.scripts)
      .map(cmd => '`' + cmd + '`').join(', ') + '.');
    if (pkg.scripts['test:site']) lines.push('  La comprobación de `dist/` requiere un build actualizado. Revisa `tests/site/site.test.mjs` cuando cambien las portadas, idiomas o endpoints.');
  }
  if (o.workflows.includes('security')) {
    lines.push('- Seguridad: auditoría de dependencias desde severidad alta, Bearer y TruffleHog sin verificación externa.');
  }
  if (o.selfHosted || o.provider === 'gitea' || o.provider === 'gitlab') {
    lines.push('Usa un runner Linux aislado con acceso a las acciones, registros e imágenes configurados. Revisa los permisos antes de aceptar contribuciones externas.');
  }
  if (o.provider === 'gitea' && o.workflows.includes('security')) {
    lines.push('El análisis requiere Git, Bash, jq y Docker con el espacio de trabajo accesible en la misma ruta. Usa un entorno efímero y aislado.');
  }
  lines.push('', 'Exige estos controles en la rama protegida y configura el despliegue para esperar a que todos pasen en el mismo commit. Estos flujos no publican el sitio.');
  return lines;
}
