import { readFileSync } from 'node:fs';
import { notices, ready } from '../src/lib/legal.ts';

const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
const examples = ['texts.ts', 'links.ts'].some(file =>
  /\{\{[A-Z_]+\}\}|example\.com/.test(readFileSync(new URL('../src/lib/' + file, import.meta.url), 'utf8')));
const expected = ['es'];
const origin = config.match(/\bsite\s*[:=]\s*['"](https?:\/\/[^'"]+)['"]/)?.[1];
if (examples || !origin || /example|ejemplo|localhost|127\.0\.0\.1|\.invalid\b|\.test\b/i.test(origin)
  || !expected.every(code => notices[code] && ready(notices[code]))
  || !Object.values(notices).every(ready)) {
  console.error('Publicación bloqueada. Revisa dominio, identidad, tratamientos, traducciones y aprobación por idioma.');
  process.exitCode = 1;
}
