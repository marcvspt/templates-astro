import { existsSync, readFileSync } from 'node:fs';
import { spdx } from './licenses.mjs';

// Lista cerrada para que un archivo local o de entorno nunca entre en el paquete.
const paths = [
  ...spdx.map(id => 'config/licenses/' + id + '.txt'),
  'config/.gitignore', 'config/package.json', 'config/tsconfig.json',
  'config/pnpm-workspace.yaml', 'config/astro.config.mjs',
  'scripts/ci.mjs', 'scripts/security.mjs',
  'config/workflows/ci.yml', 'config/workflows/security.yml',
  'markdown/AGENTS.base.md', 'markdown/CONTRIBUTING.base.md', 'markdown/README.base.md',
  'src/components/Footer.astro', 'src/components/Header.astro', 'src/components/Hero.astro',
  'src/layouts/BaseLayout.astro', 'src/lib/links.ts', 'src/lib/navigation.ts',
  'src/lib/site.ts', 'src/lib/texts.ts', 'src/lib/types/site.ts',
  'src/pages/404.astro', 'src/pages/index.astro', 'src/pages/robots.txt.ts',
  'src/styles/global.css', 'scripts/legal.mjs',
  'src/pages/legal.astro', 'src/components/LegalLinks.astro', 'src/lib/legal.ts', 'src/lib/routes.ts',
  ...['es', 'en', 'fr', 'de', 'pt'].map(code => 'src/lib/legal/' + code + '.ts'),
];

export function sources() {
  const root = new URL('../../', import.meta.url);
  return Object.fromEntries(paths.map(path => [
    path.replace(/^config\//, ''),
    readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n'),
  ]));
}

export function templates() {
  if (existsSync(new URL('../pack.mjs', import.meta.url))) return sources();
  return JSON.parse(readFileSync(new URL('../templates.json', import.meta.url), 'utf8'));
}
