import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, matchesGlob } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { astroProject, overwrite, planChanges } from '../src/destination.mjs';
import { ciSteps } from '../../scripts/ci.mjs';
import { orderManifest } from '../src/config.mjs';
import { options } from '../src/options.mjs';
import { currentProject, project } from '../src/project.mjs';
import { offerSkills } from '../src/skills.mjs';
import { sources } from '../src/sources.mjs';
import { cancelled } from '../src/ui.mjs';
import manifest from '../package.json' with { type: 'json' };

test('la ayuda muestra la versión del paquete junto al nombre de la CLI', () => {
  const cli = fileURLToPath(new URL('../src/index.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trimStart().split(/\r?\n/)[0], `${manifest.name} v${manifest.version}`);
});

test('las skills se eligen por separado desde el destino y sin aceptación automática', async () => {
  const plan = { root: 'sample', ask: true };
  const commands = [
    ['sample', ['autoskills']],
    ['sample', ['skills', 'add', 'cloudflare/security-audit-skill', '--skill', 'security-audit']],
  ];
  for (const answers of [[false, false], [true, false], [false, true], [true, true]]) {
    const calls = [];
    let index = 0;
    await offerSkills(plan, (question, initial) => {
      assert.equal(initial, false);
      assert.match(question, index ? /security-audit/ : /AutoSkills/);
      return answers[index++];
    }, (...args) => calls.push(args));
    assert.equal(index, 2);
    assert.deepEqual(calls, commands.filter((_, i) => answers[i]));
  }
  await offerSkills({ ...plan, dry: true }, assert.fail, assert.fail);
  await offerSkills({ ...plan, ask: false }, assert.fail, assert.fail);
  await offerSkills(plan, () => { throw cancelled; }, assert.fail);
});

test('si falla AutoSkills todavía se ofrece Cloudflare', async () => {
  const calls = [];
  const warnings = [];
  await offerSkills({ root: 'sample', ask: true }, () => true, (_, [name]) => {
    calls.push(name);
    if (name === 'autoskills') throw new Error('cancelado');
  }, message => warnings.push(message));
  assert.deepEqual(calls, ['autoskills', 'skills']);
  assert.match(warnings[0], /pnpx autoskills/);
});

test('el resumen muestra el idioma principal y sus rutas con y sin prefijo', () => {
  const cli = fileURLToPath(new URL('../src/index.mjs', import.meta.url));
  for (const prefix of [false, true]) {
    const result = spawnSync(process.execPath, [cli, 'sample', '--defaults', '--dry-run',
      '--i18n', 'pt-BR,es', ...(prefix ? ['--prefix'] : [])], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes('pt-br (principal) ' + (prefix ? '/pt-br/' : '/') + ', es /es/'));
  }
});

const headings = {
  'README.md': ['Qué puedes hacer', 'Cómo empezar', 'Tecnologías y arquitectura', 'Desarrollo local',
    'Variables de entorno', 'Comandos', 'Organización del proyecto', 'Seguridad y privacidad',
    'SEO y rastreo', 'Verificación', 'Despliegue', 'Solución de problemas', 'Colaboración', 'Licencia'],
  'CONTRIBUTING.md': ['Preparar una contribución', 'Entorno y dependencias', 'Convenciones del proyecto',
    'Qué comprobar según el cambio', 'Documentación', 'Mensajes de commit', 'Entrega'],
  'AGENTS.md': ['Contexto del proyecto', 'Antes de editar', 'Responsabilidades y comandos',
    'Organización y manifiesto', 'Variables de entorno', 'Base de datos y API', 'Implementación',
    'Pruebas y validación', 'Documentación y entrega'],
};

const native = { dev: 'astro dev', build: 'astro build', preview: 'astro preview', astro: 'astro' };

function checkAstro(pkg, check = false) {
  for (const [name, command] of Object.entries(native)) assert.equal(pkg.scripts[name], command);
  assert.equal(pkg.scripts.check, check ? 'astro check' : undefined);
  assert.deepEqual(Object.keys(pkg), Object.keys(orderManifest(pkg)));
  assert.deepEqual(Object.keys(pkg.scripts), Object.keys(orderManifest(pkg).scripts));
}

test('la base y la landing conservan los comandos nativos con y sin esquema de entorno', () => {
  for (const folder of ['config', 'landing']) {
    const root = new URL('../../' + folder + '/', import.meta.url);
    const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
    checkAstro(pkg);
    assert.deepEqual(Object.keys(pkg.scripts), folder === 'config' ? ['dev', 'build', 'preview', 'legal:check', 'astro']
      : ['dev', 'build', 'preview', 'test:site', 'ci', 'security', 'astro']);
    assert.equal(Object.hasOwn(pkg, 'license'), folder === 'landing');
    for (const deps of [pkg.dependencies, pkg.devDependencies]) {
      assert.deepEqual(Object.keys(deps), Object.keys(deps).sort());
    }
    const config = readFileSync(new URL('astro.config.mjs', root), 'utf8');
    assert.equal(config.includes('SITE_URL: envField.string'), folder === 'landing');
  }
  assert.deepEqual(Object.keys(manifest), ['name', 'version', 'description', 'license', 'type',
    'packageManager', 'engines', 'bin', 'files', 'scripts', 'publishConfig']);
  assert.deepEqual(Object.keys(manifest.scripts), ['prepack', 'test', 'ci', 'security']);
});

test('el entorno de ejecución y las ampliaciones locales mantienen separados Astro y auxiliares', async () => {
  const minimal = await generate('--tools', 'none', '--features', 'none', '--provider', 'none', '--no-agents');
  assert.doesNotMatch(minimal['README.md'], /\| .(?:HOST|PORT). \|/);
  assert.doesNotMatch(minimal['astro.config.mjs'], /envField/);
  assert.ok(minimal['scripts/public.env']);
  assert.equal(minimal['scripts/test.env'], undefined);
  const server = await generate('--server', '--adapter', 'node', '--tools', 'node:test,check',
    '--no-agents', '--license', 'MIT', '--holder', 'Example Team');
  assert.match(server['README.md'], /\| .HOST. \|[\s\S]*\| .PORT. \|/);
  assert.match(server['README.md'], /\[MIT\]\(LICENSE\)/);
  assert.equal(server['AGENTS.md'], undefined);

  // Ejemplo en memoria de una suite con alias y archivo privado, sin añadir opciones a la CLI.
  const pkg = JSON.parse(server['package.json']);
  const testCommand = 'node --env-file=.env.test --import ./tests/helpers/register-aliases.mjs '
    + '--test "tests/unit/**/*.test.mjs" "tests/integration/**/*.test.mjs"';
  const extended = orderManifest({ ...pkg, scripts: { ...pkg.scripts, test: testCommand } });
  checkAstro(extended, true);
  assert.equal(extended.scripts.test, testCommand);
  assert.equal(extended.scripts.start, 'node --env-file=scripts/public.env ./dist/server/entry.mjs');
});

test('View Transitions es independiente de extras, idiomas y renderizado', async () => {
  for (const args of [[], ['--no-view-transitions'], ['--features', 'none']]) {
    const files = await generate(...args);
    assert.doesNotMatch(files['src/layouts/BaseLayout.astro'], /astro:transitions|ClientRouter|transition:animate/);
    assert.doesNotMatch(files['astro.config.mjs'], /prefetch/);
    assert.doesNotMatch(files['README.md'], /ClientRouter/);
    assert.match(files['src/lib/legal.ts'], /viewTransitions: false/);
  }
  for (const args of [['--features', 'none'], ['--server', '--adapter', 'node', '--i18n', 'es,en', '--prefix']]) {
    const files = await generate('--view-transitions', '--no-agents', '--tools', 'playwright', ...args);
    const layout = files['src/layouts/BaseLayout.astro'];
    assert.match(layout, /import \{ ClientRouter, fade \} from 'astro:transitions'/);
    assert.equal(layout.match(/<ClientRouter fallback="swap" \/>/g)?.length, 1);
    assert.ok(layout.includes("transition:animate={fade({ duration: '160ms' })}"));
    assert.match(files['astro.config.mjs'], /prefetch: false/);
    assert.match(files['README.md'], /ClientRouter/);
    assert.match(files['src/lib/legal.ts'], /viewTransitions: true/);
    assert.match(files['src/lib/legal/es.ts'], /scroll: .*sessionStorage/);
    assert.match(files['tests/e2e/home.spec.ts'], /reducedMotion/);
    if (args.includes('--i18n')) {
      assert.match(files['src/components/Header.astro'], /astro:after-swap/);
      assert.match(files['src/components/Header.astro'], /astro:page-load/);
    }
  }
  await assert.rejects(generate('--view-transitions', '--no-view-transitions'), /No combines/);
});

async function generate(...args) {
  const plan = await options(['sample', '--defaults', '--pnpm-version', '12.31.0', ...args]);
  const files = project(plan);
  const pkg = JSON.parse(files['package.json']);
  // Al parsear se perderían las claves duplicadas. Comparar también el texto original.
  assert.equal(files['package.json'], JSON.stringify(pkg, null, 2) + '\n');
  for (const deps of [pkg.dependencies, pkg.devDependencies ?? {}]) {
    assert.deepEqual(Object.keys(deps), Object.keys(deps).sort());
    for (const version of Object.values(deps)) assert.match(version, /^\d+\.\d+\.\d+$/);
  }
  checkAstro(pkg, plan.dev.includes('check'));
  assert.equal(Object.hasOwn(files, 'AGENTS.md'), plan.agents);
  for (const [name, command] of Object.entries(pkg.scripts)) {
    assert.doesNotMatch(name, /^(db|email|assets|security):/);
    if (Object.hasOwn(native, name) || name === 'check') continue;
    const file = name.startsWith('test') ? 'scripts/test.env' : 'scripts/public.env';
    assert.ok(command.startsWith('node --env-file=' + file + ' '), command);
    assert.ok(files[file], file);
  }
  const patterns = [];
  for (const name of ['test', 'test:site']) {
    const command = pkg.scripts[name];
    if (!command) continue;
    if (command === 'node --env-file=scripts/test.env ./node_modules/vitest/vitest.mjs run') {
      const include = files['vitest.config.ts'].match(/include: \[([^\]]+)\]/)[1];
      patterns.push(...[...include.matchAll(/'([^']+)'/g)].map(match => match[1]));
    } else {
      assert.match(command, /^node --env-file=scripts\/test\.env --test /);
      patterns.push(...[...command.matchAll(/"([^"]+)"/g)].map(match => match[1]));
    }
  }
  if (pkg.scripts['test:e2e']) {
    const config = files['playwright.config.ts'];
    assert.match(config, /command: 'pnpm run dev --host 127\.0\.0\.1 --port 4321'/);
    const directory = config.match(/testDir: '\.\/([^']+)'/)[1];
    patterns.push(directory + '/**/*.spec.ts');
  }
  const cases = Object.keys(files).filter(path => /^tests\/.*\.(test|spec)\./.test(path));
  for (const path of cases) {
    assert.equal(patterns.filter(pattern => matchesGlob(path, pattern)).length, 1, path);
  }
  for (const pattern of patterns) assert.ok(cases.some(path => matchesGlob(path, pattern)), pattern);
  const listed = [...files['README.md'].matchAll(/^\| `pnpm run ([\w:]+)`/gm)].map(match => match[1]);
  assert.deepEqual(listed, Object.keys(pkg.scripts));
  for (const path of ['README.md', 'CONTRIBUTING.md', ...(plan.agents ? ['AGENTS.md'] : [])]) {
    const doc = files[path];
    assert.deepEqual([...doc.matchAll(/^## (.+)$/gm)].map(match => match[1]), headings[path]);
    assert.doesNotMatch(doc, /pnpm run [^\n`]*\.env|undefined/);
    assert.match(doc, /menú hamburguesa/);
    assert.ok(doc.includes('node --env-file='));
    for (const term of ['pie de página', 'nombre completo', 'LICENSE', 'UNLICENSED', 'Todos los derechos reservados', '`none`']) {
      assert.ok(doc.includes(term), path + ' debe documentar ' + term);
    }
    if (path !== 'CONTRIBUTING.md') {
      assert.match(doc, /NODE_ENV=development/);
      for (const api of ['env.schema', 'envField', 'astro/config', 'astro:env/server', 'astro:env/client', 'process.loadEnvFile()']) {
        assert.ok(doc.includes(api), path + ' debe documentar ' + api);
      }
      assert.ok(doc.includes('DEV_*'));
    }
    assert.doesNotMatch(doc, /\{\{|\.base\.md|<!--|## Preparación|Al adoptar/);
    if (!plan.agents) assert.doesNotMatch(doc, /AGENTS\.md/);
    for (const [, target] of doc.matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      const [file, anchor] = target.split('#');
      const destination = files[file || path];
      assert.ok(destination, path + ' -> ' + target);
      if (anchor) {
        const ids = [...destination.matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
          title.toLowerCase().replaceAll(' ', '-'));
        assert.ok(ids.includes(anchor), path + ' -> ' + target);
      }
    }
    for (const [, script] of doc.matchAll(/pnpm run ([\w:]+)/g)) {
      assert.ok(Object.hasOwn(pkg.scripts, script), script);
    }
  }
  return files;
}

test('la 404 se conserva con la opción antigua y enlaza la portada con prefijo', async () => {
  const files = await generate('--features', '404', '--server', '--adapter', 'node',
    '--i18n', 'en,es', '--prefix', '--tools', 'playwright');
  assert.match(files['src/pages/404.astro'], /SITE_PAGES\.Home\.href/);
  assert.match(files['src/lib/navigation.ts'], /href: '\/en\/'/);
  assert.match(files['tests/e2e/not-found.spec.ts'], /toHaveURL\('\/en\/'\)/);
  assert.match(files['AGENTS.md'], /src\/pages\/404\.astro/);
  assert.match(files['README.md'], /src\/pages\/404\.astro/);
});

test('el perfil inicial usa el ejecutor de Node sin dependencias de Vitest', async () => {
  const files = await generate();
  const pkg = JSON.parse(files['package.json']);
  assert.equal(pkg.scripts.test, 'node --env-file=scripts/test.env --test "tests/unit/**/*.test.mjs"');
  assert.equal(pkg.devDependencies.vitest, undefined);
  assert.equal(pkg.devDependencies.typescript, '7.1.2');
  assert.equal(pkg.devDependencies['@astrojs/check'], undefined);
  assert.match(files['README.md'], /\[!WARNING\][\s\S]*TypeScript 7/);
  assert.doesNotMatch(files['README.md'], /pnpm run check/);
  assert.match(files['tests/unit/normalize-path.test.mjs'], /node:test/);
  assert.ok(files['tests/unit/normalize-path.test.mjs'].includes("from '../../src/lib/normalize-path.ts'"));
  assert.match(files['src/components/Header.astro'], /@\/lib\/normalize-path\.ts/);
  assert.match(files['src/lib/normalize-path.ts'], /export const normalizePath/);
  assert.match(files['AGENTS.md'], /node:test/);
  assert.match(files['AGENTS.md'], /Optimización de imágenes/);
  assert.match(files['AGENTS.md'], /SEO e indexación/);
});

test('la preparación de skills se incluye incluso sin AGENTS.md ni herramientas', async () => {
  const files = await generate('--no-agents', '--tools', 'none');
  assert.equal(files['AGENTS.md'], undefined);
  assert.match(files['README.md'], /\[CONTRIBUTING\.md\]\(CONTRIBUTING\.md\)/);
  assert.match(files['README.md'], /pnpx autoskills/);
  assert.match(files['README.md'], /cloudflare\/security-audit-skill/);
  assert.match(files['README.md'], /node:test/);
  assert.match(files['README.md'], /Imágenes y SEO/);
  assert.doesNotMatch(files['README.md'], /pnpm run test`|AGENTS\.md/);
  assert.equal(JSON.parse(files['package.json']).scripts.test, undefined);
});

test('Vitest requiere una selección explícita y no sustituye silenciosamente a Node', async () => {
  const files = await generate('--tools', 'vitest');
  assert.equal(JSON.parse(files['package.json']).scripts.test, 'node --env-file=scripts/test.env ./node_modules/vitest/vitest.mjs run');
  assert.equal(files['tests/unit/normalize-path.test.mjs'], undefined);
  assert.ok(files['tests/unit/home.test.ts'].includes("from '@/lib/navigation.ts'"));
  assert.ok(files['vitest.config.ts'].includes("include: ['tests/unit/**/*.test.ts']"));
  await assert.rejects(generate('--tools', 'vitest,node:test'), /un solo ejecutor/);
});

test('server requiere adaptador y los nombres no pueden escapar de la carpeta', async () => {
  await assert.rejects(generate('--server'), /adaptador/);
  await assert.rejects(options(['../outside', '--defaults']), /nombre de carpeta/);
});

test('none y UNLICENSED son decisiones distintas y no copian licencias', async () => {
  for (const choice of ['none', 'UNLICENSED']) {
    const files = await generate('--license', choice);
    const pkg = JSON.parse(files['package.json']);
    assert.equal(pkg.license, choice === 'none' ? undefined : choice);
    assert.equal(pkg.private, true);
    assert.equal(files.LICENSE, undefined);
    assert.equal(Object.keys(files).some(path => path.startsWith('licenses/')), false);
  }
});

test('cada licencia SPDX produce un único texto coherente con el manifiesto', async () => {
  for (const id of ['MIT', 'Apache-2.0', 'ISC', 'GPL-3.0-only', 'MPL-2.0', 'BSD-3-Clause']) {
    const holder = ['MIT', 'ISC', 'BSD-3-Clause'].includes(id);
    const files = await generate('--license', id, ...(holder ? ['--holder', 'Example Team'] : []));
    assert.equal(JSON.parse(files['package.json']).license, id);
    assert.ok(files['README.md'].includes('[' + id + '](LICENSE)'));
    assert.ok(files.LICENSE.length > 700);
    assert.equal(files['public/LICENSE'], files.LICENSE);
    assert.match(files['src/components/Footer.astro'], /publicPath\('\/LICENSE'\)/);
    assert.equal(Object.keys(files).some(path => path.startsWith('licenses/')), false);
    if (holder) {
      assert.match(files.LICENSE, /Example Team/);
      assert.doesNotMatch(files.LICENSE, /<year>|<owner>|<copyright holders>/);
    }
  }
  await assert.rejects(generate('--license', 'MIT'), /--holder/);
  await assert.rejects(generate('--license', '../invalid'), /Licencia desconocida/);
});

test('el límite solo se incluye al solicitarlo con adaptador', async () => {
  const files = await generate('--server', '--adapter', 'node');
  assert.equal(JSON.parse(files['package.json']).dependencies['rate-limiter-flexible'], undefined);
  assert.equal(files['src/middleware.ts'], undefined);
  await assert.rejects(generate('--rate-limit'), /adaptador/);
  await assert.rejects(generate('--adapter', 'node', '--rate-window', '0'), /entero positivo/);
  await assert.rejects(generate('--rate-limit', '--no-rate-limit'), /No combines/);
});

test('la aplicación controla la cuota en las rutas dinámicas de cada adaptador', async () => {
  for (const adapter of ['node', 'netlify', 'vercel', 'cloudflare']) {
    const files = await generate('--server', '--adapter', adapter, '--rate-limit',
      '--rate-points', '15', '--rate-window', '90');
    assert.equal(JSON.parse(files['package.json']).dependencies['rate-limiter-flexible'], '11.10.0');
    assert.match(files['src/middleware.ts'], /isPrerendered[\s\S]*context\.clientAddress/);
    assert.match(files['src/lib/server/rate-limit.ts'], /points: 15,\s+duration: 90/);
    assert.match(files['src/lib/server/rate-limit.ts'], /status: 429[\s\S]*Retry-After/);
    assert.match(files['tests/unit/rate-limit.test.mjs'], /node:test/);
    assert.ok(files['tests/unit/rate-limit.test.mjs'].includes("from '../../src/lib/server/rate-limit.ts'"));
    assert.doesNotMatch(files['astro.config.mjs'], /rateLimit/);
  }
});

test('ambos controles están marcados por defecto y se respeta el orden del build', async () => {
  const files = await generate();
  const ci = files['.github/workflows/ci.yml'];
  assert.ok(files['.github/workflows/security.yml']);
  assert.doesNotMatch(ci, /pnpm run check/);
  assert.match(ci, /pnpm run ci/);
  assert.deepEqual(ciSteps(JSON.parse(files['package.json']).scripts), [
    'install --frozen-lockfile', 'run test', 'run build', 'run test:site',
  ]);
  assert.ok(files['tests/site/site.test.mjs']);
  assert.doesNotMatch(ci, /12\.30\.1/);
});

test('la plataforma explícita sustituye la detectada sin guardar la URL', async () => {
  const files = await generate('--repo', 'git@gitlab.com:team/sample.git', '--provider', 'gitea',
    '--self-hosted', '--workflows', 'security');
  assert.ok(files['.gitea/workflows/security.yml']);
  assert.equal(files['.gitea/workflows/ci.yml'], undefined);
  assert.equal(files['.gitlab-ci.yml'], undefined);
  assert.doesNotMatch(JSON.stringify(files), /team\/sample\.git/);
});

test('detección por dominio y elección manual en instancias propias', async () => {
  const gitlab = await generate('--repo', 'https://gitlab.example.org/team/site.git', '--workflows', 'ci');
  assert.match(gitlab['README.md'], /GitLab \(autoalojado\)/);
  assert.doesNotMatch(gitlab['.gitlab-ci.yml'], /trufflehog/);
  const gogs = await generate('--repo', 'ssh://git@git.example.org:2222/team/site.git', '--provider', 'gogs');
  assert.match(gogs['.drone.yml'], /type: docker/);
  await assert.rejects(generate('--repo', 'https://git.example.org/team/site'), /--provider/);
  await assert.rejects(generate('--repo', 'https://user@example.org/team/site'), /sin tokens/);
});

test('omitir los flujos no deja plantillas ni scripts postbuild', async () => {
  for (const args of [['--provider', 'none'], ['--workflows', 'none']]) {
    const files = await generate(...args);
    assert.equal(Object.keys(files).some(path => path.endsWith('.yml')), false);
    assert.equal(JSON.parse(files['package.json']).scripts['test:site'], undefined);
  }
});

test('el servidor sin herramientas no intenta ejecutar scripts inexistentes', async () => {
  const files = await generate('--server', '--adapter', 'node', '--tools', 'none', '--workflows', 'ci');
  const ci = files['.github/workflows/ci.yml'];
  assert.match(ci, /pnpm run ci/);
  assert.deepEqual(ciSteps(JSON.parse(files['package.json']).scripts), ['install --frozen-lockfile', 'run build']);
  assert.doesNotMatch(ci, /pnpm run (test|check|lint|e2e)/);
});

for (const provider of ['github', 'gitlab', 'gitea', 'gogs']) {
  test('controles independientes en ' + provider, async () => {
    for (const workflows of ['none', 'ci', 'security', 'ci,security']) {
      const files = await generate('--provider', provider, '--workflows', workflows);
      const paths = Object.keys(files).filter(path => path.endsWith('.yml'));
      const selected = workflows === 'none' ? [] : workflows.split(',');
      const single = { gitlab: '.gitlab-ci.yml', gogs: '.drone.yml' }[provider];
      const expected = single && selected.length ? [single]
        : selected.map(name => '.' + provider + '/workflows/' + name + '.yml');
      assert.deepEqual(paths.sort(), expected.sort());
      const yaml = paths.map(path => files[path]).join('\n');
      if (selected.length) assert.match(yaml, single ? /node:26-bookworm/ : /node-version: 26/);
      const scripts = JSON.parse(files['package.json']).scripts;
      assert.equal(Boolean(files['tests/site/site.test.mjs']), selected.includes('ci'));
      assert.equal(Boolean(scripts['test:site']), selected.includes('ci'));
      for (const key of ['ci', 'security']) {
        const enabled = selected.includes(key);
        const path = 'scripts/' + key + '.mjs';
        assert.equal(scripts[key], enabled ? 'node --env-file=scripts/public.env ' + path : undefined);
        assert.equal(Object.hasOwn(files, path), enabled);
        assert.equal(files['README.md'].includes('pnpm run ' + key + '`'), enabled);
        assert.equal(yaml.includes('pnpm run ' + key), enabled && !(single && key === 'security'));
      }
      if (single) {
        for (const step of ['pnpm audit --audit-level high', 'ghcr.io/bearer/', 'ghcr.io/trufflesecurity/', '--no-verification --fail --fail-on-scan-errors']) {
          assert.equal(yaml.includes(step), selected.includes('security'), step);
        }
        assert.doesNotMatch(yaml, /docker\.sock/);
      }
      for (const [, script] of yaml.matchAll(/pnpm run ([\w:]+)/g)) {
        assert.ok(Object.hasOwn(scripts, script), script);
      }
    }
  });
}

for (const rss of [false, true]) {
  for (const sitemap of [false, true]) {
    for (const robots of [false, true]) {
      const selected = Object.entries({ rss, sitemap, robots })
        .filter(([, enabled]) => enabled).map(([name]) => name).join(',') || 'none';
      test('selección de endpoints: ' + selected, async () => {
        const files = await generate('--features', selected, '--i18n', 'es,en');
        const pkg = JSON.parse(files['package.json']);
        const layout = files['src/layouts/BaseLayout.astro'];
        const site = files['tests/site/site.test.mjs'];
        const endpoints = [rss && 'rss.xml', sitemap && 'sitemap-index.xml', robots && 'robots.txt'].filter(Boolean);
        assert.ok(site.includes('for (const file of ' + JSON.stringify(endpoints) + ')'));
        const policy = files['src/pages/robots.txt.ts'];
        assert.match(files['src/pages/404.astro'], /noindex/);
        for (const endpoint of ['rss.xml', 'sitemap-index.xml', 'robots.txt']) {
          assert.equal(files['README.md'].includes('/' + endpoint), endpoints.includes(endpoint));
        }
        assert.equal(Boolean(files['src/pages/rss.xml.ts']), rss);
        assert.equal(Boolean(pkg.dependencies['@astrojs/rss']), rss);
        assert.equal(layout.includes('/rss.xml'), rss);
        assert.equal(Boolean(pkg.dependencies['@astrojs/sitemap']), sitemap);
        assert.equal(layout.includes('/sitemap-index.xml'), sitemap);
        assert.equal(Boolean(policy), robots);
        assert.equal(Boolean(policy?.includes('Sitemap:')), robots && sitemap);
      });
    }
  }
}

test('el orden conserva campos adicionales y condiciones sin modificar la entrada', () => {
  const conditions = { node: './node.js', default: './default.js' };
  const pkg = Object.freeze({ exports: conditions, scripts: Object.freeze({
    astro: 'astro', 'email:reminders': 'mail', 'db:seed:key': 'key', 'assets:brand': 'brand',
    'db:seed:prod': 'prod', 'db:seed:dev': 'dev', dev: 'astro dev',
  }), name: 'sample', custom: true });
  const ordered = orderManifest(pkg);
  assert.deepEqual(Object.keys(ordered), ['name', 'scripts', 'exports', 'custom']);
  assert.deepEqual(Object.keys(ordered.scripts), ['dev', 'db:seed:dev', 'db:seed:prod',
    'db:seed:key', 'assets:brand', 'email:reminders', 'astro']);
  assert.deepEqual(Object.keys(ordered.exports), ['node', 'default']);
  assert.deepEqual(ordered, pkg);
});

test('el perfil inicial conserva las reglas y el orden tras añadir la suite del sitio', async () => {
  const files = await generate();
  assert.deepEqual(files, await generate());
  const pkg = JSON.parse(files['package.json']);
  assert.deepEqual(Object.keys(pkg), ['name', 'version', 'private', 'description', 'type',
    'packageManager', 'engines', 'scripts', 'dependencies', 'devDependencies']);
  assert.deepEqual(Object.keys(pkg.scripts), ['dev', 'build', 'preview', 'legal:check', 'test', 'test:site', 'ci', 'security', 'astro']);
  assert.equal(pkg.scripts['test:site'], 'node --env-file=scripts/test.env --test "tests/site/**/*.test.mjs"');
  assert.equal(pkg.packageManager, 'pnpm@12.31.0');
  assert.deepEqual(pkg.engines, { node: '>=26.0.0' });
  for (const term of ['pnpx autoskills', 'security-audit', 'rama actual', 'SQL completo',
    'scripts/astro/', 'scripts/email/', 'db/schemas/NN-nombre.sql', 'db/seed.js', 'tests/integration/',
    'register-aliases.mjs', 'tests/fixtures/', 'TEXTS_GENERAL', 'env.schema', 'rate-limiter-flexible',
    'combobox', 'antetítulos', 'hreflang', 'Mensajes de commit', 'Sin servicios privados']) {
    assert.ok(files['AGENTS.md'].includes(term), term);
  }
});

test('sin herramientas, solo integridad estática sin adaptador incorpora pruebas', async () => {
  for (const extra of [[], ['--provider', 'none'], ['--workflows', 'security'], ['--adapter', 'node']]) {
    const files = await generate('--tools', 'none', '--features', 'none', ...extra);
    const site = extra.length === 0;
    const pkg = JSON.parse(files['package.json']);
    assert.deepEqual(Object.keys(pkg.scripts), ['dev', 'build', 'preview', 'legal:check', ...(site ? ['test:site'] : []),
      ...(extra.includes('none') ? [] : extra.includes('security') ? ['security'] : ['ci', 'security']), 'astro']);
    assert.deepEqual(Object.keys(files).filter(path => path.startsWith('tests/')),
      site ? ['tests/site/site.test.mjs'] : []);
    assert.ok(files['src/pages/404.astro']);
    assert.deepEqual(pkg.devDependencies, { typescript: '7.1.2' });
    assert.match(files['README.md'], /### Si el proyecto incorpora Turso/);
    assert.doesNotMatch(files['README.md'], /pnpm run db:|Clerk|SMTP|Playwright|Chromium|pnpm run test`/);
    assert.equal(Object.keys(files).some(path => /^(db|checks|e2e)\//.test(path)), false);
  }
  await assert.rejects(generate('--provider', 'none', '--workflows', 'ci'), /Sin plataforma/);
});

test('servidor con cuota, React y Vitest mantiene los tipos y el inicio según adaptador', async () => {
  for (const adapter of ['node', 'netlify']) {
    const files = await generate('--server', '--adapter', adapter, '--react', '--rate-limit',
      '--tools', 'vitest,check,playwright', '--license', 'UNLICENSED', '--workflows', 'none');
    const pkg = JSON.parse(files['package.json']);
    assert.deepEqual(Object.keys(pkg), ['name', 'version', 'private', 'description', 'license', 'type',
      'packageManager', 'engines', 'scripts', 'dependencies', 'devDependencies']);
    assert.deepEqual(Object.keys(pkg.scripts), ['dev', 'build', 'preview', 'legal:check', ...(adapter === 'node' ? ['start'] : []),
      'check', 'test', 'test:e2e', 'astro']);
    if (adapter === 'node') assert.equal(pkg.scripts.start, 'node --env-file=scripts/public.env ./dist/server/entry.mjs');
    for (const type of ['@types/react', '@types/react-dom']) {
      assert.ok(pkg.devDependencies[type]);
      assert.equal(pkg.dependencies[type], undefined);
    }
    assert.ok(files['tests/unit/rate-limit.test.ts'].includes("from '../../src/lib/server/rate-limit.ts'"));
    assert.equal(files['tests/site/site.test.mjs'], undefined);
  }
});

for (const provider of ['github', 'gitea', 'gitlab', 'gogs']) {
  test('fases disjuntas y orden de integridad en ' + provider, async () => {
    const files = await generate('--provider', provider, '--workflows', 'ci', '--i18n', 'en,es', '--prefix',
      '--tools', 'playwright,eslint,prettier,node:test,check,eslint');
    const { scripts } = JSON.parse(files['package.json']);
    assert.deepEqual(Object.keys(scripts), ['dev', 'build', 'preview', 'legal:check', 'check', 'lint', 'lint:fix',
      'format', 'format:check', 'test', 'test:site', 'test:e2e', 'ci', 'astro']);
    assert.equal(scripts['lint:fix'], scripts.lint + ' --fix');
    assert.equal(scripts['format:check'], scripts.format.replace('--write', '--check'));
    assert.equal(scripts['test:e2e'], 'node --env-file=scripts/test.env ./node_modules/@playwright/test/cli.js test');
    assert.ok(files['playwright.config.ts'].includes("testDir: './tests/e2e'"));
    assert.ok(files['tests/e2e/home.spec.ts'].includes("page.goto('/en/')"));
    assert.ok(files['tests/e2e/not-found.spec.ts'].includes("toHaveURL('/en/')"));
    for (const code of ['en', 'es']) {
      assert.ok(files['tests/site/site.test.mjs'].includes(JSON.stringify({ code, href: '/' + code + '/' })));
    }
    const yaml = Object.entries(files).find(([path]) => path.endsWith('.yml'))[1];
    assert.match(yaml, /pnpm run ci/);
    const base = ['install --frozen-lockfile', 'run lint', 'run test', 'run build', 'run test:site'];
    assert.deepEqual(ciSteps(scripts, true), [...base, 'exec playwright install --with-deps chromium', 'run test:e2e']);
    assert.deepEqual(ciSteps(scripts, false), [...base, 'exec playwright install chromium', 'run test:e2e']);
    assert.doesNotMatch(yaml, /--fix|--write|continue-on-error|allow_failure|\|\| true/);
  });
}

test('todas las opciones conservan TypeScript 7 y check queda fuera de CI', async () => {
  for (const args of [['--tools', 'check'], ['--tools', 'eslint'], ['--svelte'], ['--tools', 'vitest,playwright']]) {
    const files = await generate(...args);
    const pkg = JSON.parse(files['package.json']);
    const check = args.includes('check');
    const version = '7.1.2';
    assert.equal(pkg.devDependencies.typescript, version);
    assert.equal(pkg.scripts.check, check ? 'astro check' : undefined);
    assert.doesNotMatch(files['.github/workflows/ci.yml'], /pnpm run check/);
    if (check) assert.match(files['README.md'], /Queda fuera de CI/);
    assert.ok(files['README.md'].includes('TypeScript ' + version));
    assert.match(files['README.md'], /\[!WARNING\]/);
  }
});

test('cada herramienta de edición añade solo su pareja, sin correcciones en CI', async () => {
  for (const [tool, pair] of [['eslint', ['lint', 'lint:fix']], ['prettier', ['format', 'format:check']]]) {
    const files = await generate('--tools', tool);
    assert.deepEqual(Object.keys(JSON.parse(files['package.json']).scripts),
      ['dev', 'build', 'preview', 'legal:check', ...pair, 'test:site', 'ci', 'security', 'astro']);
    assert.doesNotMatch(files['.github/workflows/ci.yml'], /lint:fix|pnpm run format/);
  }
});

test('el ejecutable rechaza una carpeta existente sin Astro antes de escribir', () => {
  const result = spawnSync(process.execPath, ['src/index.mjs', 'src', '--defaults', '--pnpm-version', '10.26.0'],
    { cwd: new URL('../', import.meta.url), encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /La carpeta ya existe/);
});

test('la creación fija las versiones estables seleccionadas sin modificar la simulación', async () => {
  const plan = await options(['demo', '--defaults', '--pnpm-version', '10.26.0', '--features', 'rss']);
  const local = project(plan);
  const requested = [];
  const files = await currentProject(plan, async url => {
    const name = new URL(url).pathname.slice(1, -'/latest'.length);
    requested.push(name);
    return Response.json({ name, version: name === 'typescript' ? '7.2.0' : '8.0.1' });
  });
  const pkg = JSON.parse(files['package.json']);
  assert.deepEqual(requested.sort(), Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).sort());
  assert.equal(pkg.dependencies.astro, '8.0.1');
  assert.equal(pkg.dependencies['@astrojs/rss'], '8.0.1');
  assert.equal(pkg.devDependencies.typescript, '7.2.0');
  assert.match(files['README.md'], /TypeScript 7\.2\.0/);
  assert.deepEqual(project(plan), local);
});

test('la creación rechaza errores del registro, versiones inestables y cambios de versión mayor de TS', async () => {
  const plan = await options(['demo', '--defaults', '--pnpm-version', '10.26.0']);
  for (const value of [{ version: '7.2.0-beta.1' }, { version: '8.0.0' }, { name: 'other' }, { deprecated: 'retirado' }]) {
    await assert.rejects(currentProject(plan, async url => {
      const name = new URL(url).pathname.slice(1, -'/latest'.length);
      return Response.json({ name, version: '7.1.2', ...(name === 'typescript' ? value : {}) });
    }), /validar typescript/);
  }
  await assert.rejects(currentProject(plan, async () => new Response(null, { status: 503 })), /HTTP 503/);
});

function starter(t) {
  const parent = mkdtempSync(join(tmpdir(), 'templates-astro-'));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = join(parent, 'sample');
  mkdirSync(join(root, 'src', 'pages'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'sample', dependencies: { astro: '^7' } }));
  writeFileSync(join(root, 'src', 'pages', 'index.astro'), 'Portada original');
  writeFileSync(join(root, 'README.md'), 'Sin cambios');
  writeFileSync(join(root, 'custom.txt'), 'Conservar');
  return { root, parent };
}

test('el binario distribuible simula sin fuentes externas ni archivos de entorno', t => {
  const root = mkdtempSync(join(tmpdir(), 'astro-package-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const templates = sources();
  assert.ok(Object.keys(templates).every(path => !path.startsWith('landing/') && !path.endsWith('.env')));
  cpSync(new URL('../src/', import.meta.url), join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'templates.json'), JSON.stringify(templates));
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest));
  const result = spawnSync(process.execPath, ['src/index.mjs', 'sample', '--defaults', '--dry-run',
    '--features', 'none', '--tools', 'none', '--provider', 'none', '--i18n', 'en,es', '--prefix'],
  { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  for (const path of ['src/pages/en/legal.astro', 'src/pages/es/legal.astro', 'scripts/legal.mjs',
    'scripts/public.env', 'src/components/LegalLinks.astro']) assert.ok(result.stdout.includes(path), path);
  assert.equal(existsSync(join(root, 'sample')), false);
});

test('avisos por idioma y perfil, independientes de los extras', async () => {
  for (const languages of ['', 'en,es', 'es,en', 'fr,de,pt,it']) {
    for (const prefix of languages ? [false, true] : [false]) {
      for (const server of [false, true]) {
        const files = await generate('--features', server ? 'dark,sitemap' : 'none',
          ...(server ? ['--server', '--adapter', 'node', '--rate-limit'] : []),
          ...(languages ? ['--i18n', languages] : []), ...(prefix ? ['--prefix'] : []));
        const expected = (languages || 'es').split(',').map((lang, i) =>
          'src/pages/' + (prefix || i ? lang + '/' : '') + 'legal.astro');
        assert.deepEqual(Object.keys(files).filter(path => path.endsWith('/legal.astro')).sort(), expected.sort());
        for (const path of expected) assert.match(files[path], /export const prerender = true/);
        assert.ok(files['src/lib/legal.ts'].includes('dark: ' + server));
        assert.ok(files['src/lib/legal.ts'].includes('windowSeconds: ' + (server ? 60 : 0)));
        assert.equal(files['astro.config.mjs'].includes("endsWith('/legal')"), server);
        assert.equal(files['src/lib/legal.ts'].includes('notice(es, false)'), languages.includes('it'));
        assert.match(files['src/lib/routes.ts'], /import.meta.env.BASE_URL/);
        if (languages) assert.match(files['src/components/Header.astro'], /hashchange/);
        for (const doc of ['README.md', 'AGENTS.md', 'CONTRIBUTING.md']) assert.match(files[doc], /legal:check/);
      }
    }
  }
});

test('protege rutas y textos propios sin crear copia ni modificar el aviso', async t => {
  const files = await generate();
  for (const path of ['pages/legal.astro', 'pages/en/legal/index.md', 'pages/[locale]/legal.astro',
    'pages/[slug].astro', 'pages/[...path].astro', 'lib/legal.ts', 'components/Footer.astro']) {
    const { root, parent } = starter(t);
    const target = join(root, 'src', path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, 'Aviso legal propio');
    assert.throws(() => planChanges(root, files), /aviso legal existente/);
    assert.deepEqual(readdirSync(parent), ['sample']);
    assert.equal(readFileSync(target, 'utf8'), 'Aviso legal propio');
  }
});

test('publicación bloqueada hasta completar cada idioma y validar el origen', async t => {
  const { root } = starter(t);
  const files = await generate('--i18n', 'es,en');
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  const run = () => spawnSync(process.execPath, ['--env-file=scripts/public.env', 'scripts/legal.mjs'],
    { cwd: root, encoding: 'utf8' });
  assert.match(run().stderr, /Publicación bloqueada/);
  const path = join(root, 'src/lib/legal.ts');
  const completed = files['src/lib/legal.ts'] + `
Object.assign(owner, { operator: 'Entidad Alfa', controller: 'Entidad Beta',
  operatorContact: 'equipo@alfa.local', privacyContact: 'datos@beta.local' });
for (const entry of Object.values(notices)) Object.assign(entry, {
  approved: true, reviewed: '2025-01-01', basis: 'Base simulada', recipientsAndTransfers: 'Entidad Alfa',
  retention: 'Hasta completar la entrega', jurisdiction: 'Territorio simulado',
});
`;
  writeFileSync(path, completed);
  assert.equal(run().status, 1);
  writeFileSync(join(root, 'astro.config.mjs'), files['astro.config.mjs'].replace('example.com', 'alfa.local'));
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr);
  for (const field of ["translated = false", "approved = false", "basis = ''", "retention = 'Ejemplo'",
    "reviewed = '2025-02-30'"]) {
    writeFileSync(path, completed + 'notices.en.' + field + ';');
    assert.equal(run().status, 1);
  }
});

const updates = {
  'package.json': JSON.stringify({ name: 'sample', dependencies: { astro: '7.5.4' } }),
  'src/pages/index.astro': 'Portada nueva',
  'src/pages/404.astro': 'Página no encontrada',
  'README.md': 'Sin cambios',
};

test('detecta el proyecto actual y el nombrado sin escribir durante la simulación', t => {
  const { root, parent } = starter(t);
  const cli = fileURLToPath(new URL('../src/index.mjs', import.meta.url));
  for (const [cwd, args] of [[root, []], [root, ['.']], [parent, ['sample']]]) {
    const result = spawnSync(process.execPath, [cli, ...args, '--defaults', '--dry-run'], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Proyecto Astro detectado/);
    assert.match(result.stdout, /reemplazar\s+package\.json/);
    assert.match(result.stdout, /crear\s+src\/pages\/404\.astro/);
  }
  const blocked = spawnSync(process.execPath, [cli, '--defaults'], { cwd: root, encoding: 'utf8' });
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /confirmación interactiva/);
  assert.deepEqual(readdirSync(parent), ['sample']);
  assert.deepEqual(readdirSync(join(root, 'src', 'pages')), ['index.astro']);
  assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), 'Sin cambios');
});

test('rechazar la confirmación no cambia archivos ni crea una copia', async t => {
  const { root, parent } = starter(t);
  const plan = planChanges(root, updates);
  await assert.rejects(overwrite(root, updates, plan, async (message, initial) => {
    assert.ok(message.includes(root));
    assert.equal(initial, false);
    return false;
  }), /Cancelado/);
  assert.deepEqual(readdirSync(parent), ['sample']);
  assert.equal(readFileSync(join(root, 'src/pages/index.astro'), 'utf8'), 'Portada original');
});

test('una aceptación explícita respalda los originales y conserva el contenido ajeno', async t => {
  const { root, parent } = starter(t);
  const original = readFileSync(join(root, 'package.json'), 'utf8');
  const backup = await overwrite(root, updates, planChanges(root, updates), async () => true);
  assert.equal(dirname(backup), parent);
  assert.equal(readFileSync(join(backup, 'package.json'), 'utf8'), original);
  assert.equal(readFileSync(join(backup, 'src/pages/index.astro'), 'utf8'), 'Portada original');
  assert.equal(existsSync(join(backup, 'README.md')), false);
  assert.equal(JSON.parse(readFileSync(join(backup, 'changes.json'), 'utf8')).length, 3);
  for (const [path, content] of Object.entries(updates)) {
    assert.equal(readFileSync(join(root, path), 'utf8'), content);
  }
  assert.equal(readFileSync(join(root, 'custom.txt'), 'utf8'), 'Conservar');
  assert.ok(planChanges(root, updates).every(item => item.action === 'conservar'));
});

test('se cancela si el proyecto cambia después de mostrar el plan', async t => {
  const { root, parent } = starter(t);
  const plan = planChanges(root, updates);
  writeFileSync(join(root, 'README.md'), 'Cambio posterior');
  await assert.rejects(overwrite(root, updates, plan, async () => true), /cambió/);
  assert.deepEqual(readdirSync(parent), ['sample']);
  assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), 'Cambio posterior');
});

test('detecta Astro en desarrollo y rechaza enlaces, rutas externas y manifiestos inválidos', t => {
  const { root, parent } = starter(t);
  const manifest = join(root, 'package.json');
  writeFileSync(manifest, JSON.stringify({ devDependencies: { astro: '7.5.4' } }));
  assert.ok(astroProject(root));
  const outside = join(parent, 'other');
  mkdirSync(outside);
  writeFileSync(join(outside, 'package.json'), JSON.stringify({ dependencies: { astro: '^7' } }));
  assert.equal(astroProject(outside), false);
  symlinkSync(outside, join(root, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => planChanges(root, { 'linked/file': 'x' }), /enlace/);
  assert.throws(() => planChanges(root, { '../outside': 'x' }), /inválida/);
  assert.throws(() => planChanges(root, { 'src/pages': 'x' }), /incompatible/);
  for (const content of ['{}', '{', 'null']) {
    writeFileSync(manifest, content);
    assert.equal(astroProject(root), false);
  }
});
