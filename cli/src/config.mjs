import { applyLicense } from './licenses.mjs';
import { addRateLimit } from './rate-limit.mjs';

const adapters = { node: '11.2.3', netlify: '8.3.1', vercel: '12.0.3', cloudflare: '15.0.1' };
const frameworks = {
  react: { '@astrojs/react': '7.1.11', react: '19.3.1', 'react-dom': '19.3.1' },
  preact: { '@astrojs/preact': '6.1.7', preact: '11.3.0' },
  vue: { '@astrojs/vue': '7.1.7', vue: '3.5.48' },
  svelte: { '@astrojs/svelte': '9.1.7', svelte: '5.63.0' },
};

export const json = object => JSON.stringify(object, null, 2) + '\n';

export function nodeScript(files, command, profile = 'public') {
  const path = 'scripts/' + profile + '.env';
  files[path] ??= profile === 'test' ? 'NODE_ENV=test\n'
    : '# Solo valores públicos. Conserva el entorno de cada tarea.\n';
  return 'node --env-file=' + path + ' ' + command;
}

const fields = ['name', 'version', 'private', 'description', 'license', 'type', 'packageManager',
  'engines', 'scripts', 'dependencies', 'devDependencies'];
const scriptOrder = ['dev', 'build', 'preview', 'legal:check', 'start', 'check', 'lint', 'lint:fix', 'format',
  'format:check', 'test', 'test:site', 'test:e2e', 'db:seed:dev', 'db:seed:prod', 'db:seed:key'];

export function orderManifest(pkg) {
  const result = { ...pkg };
  const ordered = (object, keys) => Object.fromEntries(keys.map(key => [key, object[key]]));
  for (const key of ['dependencies', 'devDependencies']) {
    if (pkg[key]) result[key] = ordered(pkg[key], Object.keys(pkg[key]).sort());
  }
  if (pkg.scripts) {
    const extra = Object.keys(pkg.scripts).filter(key => !scriptOrder.includes(key) && key !== 'astro');
    const keys = [...scriptOrder, ...extra.sort(), 'astro'].filter(key => Object.hasOwn(pkg.scripts, key));
    result.scripts = ordered(pkg.scripts, keys);
  }
  return ordered(result, [...fields.filter(key => Object.hasOwn(pkg, key)),
    ...Object.keys(pkg).filter(key => !fields.includes(key))]);
}

export function configure(files, o, routes) {
  const { adapter, framework, extras, output, locales, prefix } = o;
  const pkg = JSON.parse(files['package.json']);
  pkg.scripts['legal:check'] = nodeScript(files, 'scripts/legal.mjs');
  const ts = JSON.parse(files['tsconfig.json']);
  const deps = pkg.dependencies;
  const dev = pkg.devDependencies ?? {};
  Object.assign(pkg, { name: o.name, description: 'Sitio web de ' + o.name, packageManager: 'pnpm@' + o.pnpm });
  const imports = ["import { defineConfig } from 'astro/config';", "import tailwindcss from '@tailwindcss/vite';"];
  const integrations = [];
  const settings = ['site', "output: '" + output + "'"];
  if (o.viewTransitions) settings.push('prefetch: false');
  if (adapter !== 'none') {
    deps['@astrojs/' + adapter] = adapters[adapter];
    imports.push("import " + adapter + " from '@astrojs/" + adapter + "';");
    settings.push('adapter: ' + adapter + (adapter === 'node' ? "({ mode: 'standalone' })" : '()'));
    if (adapter === 'cloudflare') dev.cf = '1.4.0';
    if (output === 'server' && adapter === 'node') pkg.scripts.start = nodeScript(files, './dist/server/entry.mjs');
  }
  if (locales.length) {
    settings.push('i18n: { locales: ' + JSON.stringify(locales).replaceAll('"', "'")
      + ", defaultLocale: '" + locales[0] + "', routing: { prefixDefaultLocale: " + prefix + ' } }');
  }
  if (extras.includes('sitemap')) {
    imports.push("import sitemap from '@astrojs/sitemap';");
    // El sitemap no puede descubrir todas las páginas renderizadas por petición.
    const pages = routes.map(({ href }) => "new URL('" + href + "', site).href");
    const custom = output === 'server' ? 'customPages: [' + pages.join(', ') + '], ' : '';
    integrations.push("sitemap({ " + custom + "filter: url => !new URL(url).pathname.replace(/\\/$/, '').endsWith('/legal') })");
  } else delete deps['@astrojs/sitemap'];
  if (framework !== 'none') {
    Object.assign(deps, frameworks[framework]);
    imports.push("import " + framework + " from '@astrojs/" + framework + "';");
    integrations.push(framework + '()');
    if (['react', 'preact'].includes(framework)) {
      Object.assign(ts.compilerOptions, { jsx: 'react-jsx', jsxImportSource: framework });
    }
    if (framework === 'react') Object.assign(dev, { '@types/react': '19.3.4', '@types/react-dom': '19.3.0' });
    if (framework === 'svelte') {
      files['svelte.config.js'] = "import { vitePreprocess } from '@astrojs/svelte';\n\nexport default { preprocess: vitePreprocess() };\n";
    }
  }
  if (extras.includes('mdx')) {
    deps['@astrojs/mdx'] = '8.2.1';
    deps['@astrojs/markdown-satteri'] = '0.5.1';
    imports.push("import mdx from '@astrojs/mdx';");
    integrations.push('mdx()');
  }
  if (extras.includes('rss')) deps['@astrojs/rss'] = '4.0.20';
  if (integrations.length) settings.push('integrations: [' + integrations.join(', ') + ']');
  settings.push('vite: { plugins: [tailwindcss()] }');
  files['astro.config.mjs'] = [
    '// @ts-check', ...imports, '', "const site = '" + o.site + "';", '',
    'export default defineConfig({', ...settings.map(line => '  ' + line + ','), '});', '',
  ].join('\n');
  configureTools(files, o, pkg, dev, routes[0].href);
  applyLicense(files, pkg, o);
  if (o.rateLimit) addRateLimit(files, pkg, o);
  if (Object.keys(dev).length) pkg.devDependencies = dev;
  files['tsconfig.json'] = json(ts);
  files['pnpm-workspace.yaml'] = files['pnpm-workspace.yaml'].replace(/^#[^\n]*\n/gm, '');
  files['.gitignore'] += '\n.vercel/\n.wrangler/\n.cf/\n';
  return pkg;
}

function configureTools(files, o, pkg, dev, homeHref) {
  const scripts = pkg.scripts;
  if (o.dev.includes('check')) {
    dev['@astrojs/check'] = '0.9.12';
    scripts.check = 'astro check';
  }
  if (o.dev.includes('eslint')) {
    pkg.engines.node = '>=26.3.0';
    Object.assign(dev, { eslint: '10.17.0', 'eslint-plugin-astro': '3.2.3',
      '@typescript-eslint/parser': '8.79.0' });
    scripts.lint = nodeScript(files, './node_modules/eslint/bin/eslint.js src');
    scripts['lint:fix'] = scripts.lint + ' --fix';
    files['eslint.config.mjs'] = `import astro from 'eslint-plugin-astro';
import parser from '@typescript-eslint/parser';

export default [
  ...astro.configs.recommended,
  { files: ['**/*.ts', '**/*.tsx'], languageOptions: { parser }, rules: { 'no-debugger': 'error' } },
  { files: ['**/*.astro'], languageOptions: { parserOptions: { parser } } },
];
`;
  }
  if (o.dev.includes('prettier')) {
    Object.assign(dev, { prettier: '3.10.3', 'prettier-plugin-astro': '1.1.2' });
    const prettier = nodeScript(files, './node_modules/prettier/bin/prettier.cjs');
    scripts.format = prettier + ' --write src';
    scripts['format:check'] = prettier + ' --check src';
    files['.prettierrc.json'] = json({ plugins: ['prettier-plugin-astro'], singleQuote: true,
      overrides: [{ files: '*.astro', options: { parser: 'astro' } }] });
  }
  if (o.dev.includes('node:test')) {
    scripts.test = nodeScript(files, '--test "tests/unit/**/*.test.mjs"', 'test');
    const header = 'src/components/Header.astro';
    const helper = files[header].match(/^const normalizePath = .*;$/m)?.[0];
    if (!helper) throw new Error('No se encontró normalizePath en Header.astro.');
    files['src/lib/normalize-path.ts'] = 'export ' + helper + '\n';
    files[header] = files[header].replace(helper + '\n', '')
      .replace('---\n', "---\nimport { normalizePath } from '@/lib/normalize-path.ts';\n");
    files['tests/unit/normalize-path.test.mjs'] = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizePath } from '../../src/lib/normalize-path.ts';

test('conserva la raíz del sitio', () => {
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath(''), '/');
});

test('compara rutas sin alterar los segmentos internos', () => {
  assert.equal(normalizePath('/en/about///'), '/en/about');
  assert.equal(normalizePath('/en/about'), '/en/about');
});
`;
  }
  if (o.dev.includes('vitest')) {
    dev.vitest = '5.1.2';
    scripts.test = nodeScript(files, './node_modules/vitest/vitest.mjs run', 'test');
    files['vitest.config.ts'] = "import { getViteConfig } from 'astro/config';\n\nexport default getViteConfig({ test: { include: ['tests/unit/**/*.test.ts'] } });\n";
    files['tests/unit/home.test.ts'] = `import { expect, test } from 'vitest';
import { SITE_PAGES } from '@/lib/navigation.ts';

test('la portada tiene ruta y título', () => {
  expect(SITE_PAGES.Home.href).toMatch(/^\\//);
  expect(SITE_PAGES.Home.title.trim()).not.toBe('');
});
`;
  }
  if (o.dev.includes('playwright')) {
    dev['@playwright/test'] = '1.66.1';
    scripts['test:e2e'] = nodeScript(files, './node_modules/@playwright/test/cli.js test', 'test');
    files['.gitignore'] += '\nplaywright-report/\ntest-results/\n';
    files['playwright.config.ts'] = `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  webServer: { command: 'pnpm run dev --host 127.0.0.1 --port 4321', url: 'http://127.0.0.1:4321' },
  use: { baseURL: 'http://127.0.0.1:4321' },
});
`;
    files['tests/e2e/legal.spec.ts'] = `import { expect, test } from '@playwright/test';

test('aviso móvil sin JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await page.goto('http://127.0.0.1:4321${homeHref}legal/');
  await expect(page.locator('main h3')).toHaveCount(14);
  await expect(page.locator('footer a[href*="legal/#"]')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.close();
});
`;
    files['tests/e2e/home.spec.ts'] = `import { expect, test } from '@playwright/test';

test('la portada muestra su encabezado', async ({ page }) => {
  await page.goto('${homeHref}');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
`;
    if (o.viewTransitions) {
      files['tests/e2e/home.spec.ts'] += `
test('navega al aviso y vuelve sin recargar con movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('${homeHref}');
  const original = await page.evaluateHandle(() => document);
  await page.locator('footer a[href$="legal/#privacy"]').click();
  await expect(page).toHaveURL('${homeHref}legal/#privacy');
  await expect(page.locator('h2#privacy')).toBeInViewport();
  expect(await original.evaluate(doc => doc === document)).toBe(true);
  await page.goBack();
  await expect(page).toHaveURL('${homeHref}');
  await expect(page.locator('h2#privacy')).toHaveCount(0);
  await expect(page.locator('main h1')).toBeVisible();
  expect(await original.evaluate(doc => doc === document)).toBe(true);
});
`;
    }
    files['tests/e2e/not-found.spec.ts'] = `import { expect, test } from '@playwright/test';

test('una ruta inexistente devuelve 404 y permite volver al inicio', async ({ page }) => {
  const response = await page.goto('${homeHref}missing-page-for-test/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\\bnoindex\\b/);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
  await main.getByRole('link').and(page.locator('a[href="${homeHref}"]')).click();
  await expect(page).toHaveURL('${homeHref}');
});
`;
  }
}
