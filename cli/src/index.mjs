#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { overwrite, planChanges } from './destination.mjs';
import { execFileSync } from 'node:child_process';
import { options, help, endpoints } from './options.mjs';
import { currentProject, project } from './project.mjs';
import { platformName } from './repository.mjs';
import { routesFor } from './locales.mjs';
import { offerSkills } from './skills.mjs';
import { banner, cancelled, confirm, error, finish, mint, pink, soft, success } from './ui.mjs';

function pnpm(command, cwd) {
  // Solo comandos fijos, sin interpolar el destino ni datos introducidos por el usuario.
  const windows = process.platform === 'win32';
  return execFileSync(windows ? 'cmd.exe' : 'pnpm', windows ? ['/d', '/c', 'pnpm', command] : [command],
    { cwd, encoding: 'utf8', stdio: command === 'install' ? 'inherit' : 'pipe' });
}

function version(o) {
  const active = process.env.npm_config_user_agent?.match(/^pnpm\/([\d.]+)/)?.[1];
  const value = o.pnpm ?? active ?? (o.dry ? '10.26.0' : pnpm('--version', process.cwd()).trim());
  const [major, minor] = value.split('.').map(Number);
  if (!/^\d+\.\d+\.\d+$/.test(value) || major < 10 || major === 10 && minor < 26) {
    throw new Error('Se requiere una versión exacta de pnpm >=10.26.0.');
  }
  return value;
}

async function main() {
  banner();
  const o = await options(process.argv.slice(2));
  if (!o) return console.log(help);
  const { root, existing } = o;
  o.pnpm = version(o);
  const files = o.dry ? project(o) : await currentProject(o);
  const { engines, dependencies, devDependencies } = JSON.parse(files['package.json']);
  const summary = [
    ['Node requerido', engines.node], ['Astro', dependencies.astro], ['TypeScript', devDependencies.typescript],
    ['Destino', root], ['Dominio', o.site], ['Renderizado', o.output + ' / ' + o.adapter], ['Componentes', o.framework],
    ['Idiomas', routesFor(o).map(({ code, href }, i) =>
      code + (i === 0 && o.locales.length ? ' (principal)' : '') + ' ' + href).join(', ')],
    ...endpoints.map(key => [endpointNames[key], o.extras.includes(key) ? success('sí') : 'no']),
    ['View Transitions', o.viewTransitions ? success('sí · ClientRouter') : 'no'],
    ['Otras opciones', o.extras.filter(key => !endpoints.includes(key)).join(', ') || 'ninguna'],
    ['Herramientas', o.dev.join(', ') || 'ninguna'], ['pnpm', o.pnpm],
    ['Repositorio', platformName(o)], ['Flujos', o.workflows.join(', ') || 'ninguno'],
    ['Avisos legales', routesFor(o).map(({ href }) => href + 'legal/').join(', ') + ' · borrador · pnpm run legal:check'],
    ['Licencia', o.license],
    ['Límite por IP', o.rateLimit ? o.rateLimit.points + ' solicitudes / ' + o.rateLimit.duration + ' s por instancia' : 'desactivado'],
    ['AGENTS.md', o.agents ? 'sí' : 'no'], ['Git', o.git ? 'sí' : 'no'], ['Instalar', o.install ? 'sí' : 'no'],
  ];
  console.log('\n' + pink('  ' + o.name) + soft('  /  ' + Object.keys(files).length + ' archivos'));
  for (const [key, value] of summary) console.log(soft('  │ ') + mint(key.padEnd(17)) + value);
  if (o.dry) console.log('  Versiones de referencia locales. Al crear el proyecto se consultará npm.');
  if (o.dev.includes('check')) console.log('  Aviso: Astro Check aún no admite TS 7. El script queda fuera de CI.');
  if (o.dev.includes('eslint') || o.framework === 'svelte') {
    console.log('  Aviso: revisa la compatibilidad con TypeScript 7 antes de instalar. La CLI no cambia de versión mayor.');
  }
  if (o.site === 'https://example.com') console.log('  Cambia example.com antes de publicar.');
  if (o.rateLimit && o.output === 'static') console.log('  El límite solo afecta a rutas bajo demanda. Las páginas estáticas quedan fuera.');
  const plan = existing ? planChanges(root, files) : null;
  if (existing) {
    console.log('\n' + plan.map(({ action, path }) => '  ' + action.padEnd(13) + path).join('\n'));
    console.log('  Los archivos indicados se sustituyen completos, incluido package.json si cambia.');
    console.log('  Se guardará una copia de los originales junto al proyecto. Los demás archivos se conservan.');
  }
  if (o.dry) {
    if (!existing) console.log('\n' + Object.keys(files).sort().map(path => '  ' + path).join('\n'));
    return console.log(mint('\n  Simulación. No se han escrito archivos ni ejecutado comandos externos.'));
  }
  if (existing) {
    if (plan.every(item => item.action === 'conservar')) {
      console.log('El proyecto ya está al día.');
      return offerSkills(o);
    }
    const backup = await overwrite(root, files, plan);
    finish();
    console.log(success('Proyecto actualizado. Copia de seguridad en ' + backup));
    console.log('Revisa los cambios y ejecuta pnpm install desde ' + root + '.');
    return offerSkills(o);
  }
  if (o.ask && !await confirm('¿Crear el proyecto?', true)) throw cancelled;
  finish();
  mkdirSync(root);
  try {
    for (const [path, content] of Object.entries(files)) {
      const target = join(root, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content, { flag: 'wx' });
    }
    if (o.git) execFileSync('git', ['init'], { cwd: root, stdio: 'inherit' });
    if (o.install) pnpm('install', root);
  } catch (e) {
    throw new Error(e.message + '\nRevisa los archivos conservados en ' + root + ' antes de continuar.');
  }
  console.log(success('\n  ✓ Proyecto creado\n'));
  await offerSkills(o);
  console.log('  cd ' + o.name);
  if (!o.install) console.log('  pnpm install');
  console.log('  pnpm run dev\n');
  if (o.workflows.length) {
    console.log('  Antes del push, ejecuta estos controles desde el proyecto.');
    if (o.workflows.includes('security')) console.log('  Seguridad requiere Git inicializado y Docker en ejecución.');
    for (const control of o.workflows) console.log('  pnpm run ' + control);
    console.log('  Incluye pnpm-lock.yaml en Git y exige los controles del mismo commit antes de desplegar.');
    if (o.provider === 'gogs') console.log('  Conecta el repositorio de Gogs a Drone CI para activar .drone.yml.');
  }
}

const endpointNames = { rss: 'RSS', sitemap: 'Sitemap', robots: 'robots.txt' };

main().finally(finish).catch(e => {
  console.error(error('\n  ' + e.message));
  process.exitCode = e === cancelled ? 130 : 1;
});
