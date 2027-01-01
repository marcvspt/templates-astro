import { readdirSync, constants, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync,
  rmdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { cancelled, confirm } from './ui.mjs';

const stat = path => lstatSync(path, { throwIfNoEntry: false });
const signature = entry => entry && [entry.dev, entry.ino, entry.size, entry.ctimeMs].join(':');

export function astroProject(root) {
  if (!stat(root)?.isDirectory() || !stat(join(root, 'src'))?.isDirectory()
    || !stat(join(root, 'src', 'pages'))?.isDirectory()) return false;
  const path = join(root, 'package.json');
  if (!stat(path)?.isFile()) return false;
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    if (error instanceof SyntaxError) return false;
    throw error;
  }
  return [pkg?.dependencies, pkg?.devDependencies].some(group => typeof group?.astro === 'string' && group.astro.trim());
}

export function destination(folder, dry) {
  const root = resolve(folder);
  const existing = Boolean(stat(root));
  if (existing && !astroProject(root)) {
    throw new Error('La carpeta ya existe. Se requiere un proyecto Astro con package.json y src/pages/. No se modificará.');
  }
  if (existing && !dry && !(process.stdin.isTTY && process.stdout.isTTY)) {
    throw new Error('Sobrescribir un proyecto Astro requiere confirmación interactiva. Usa --dry-run para revisarlo.');
  }
  return { root, existing };
}

function inspect(root, path) {
  const parts = path.split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || /[\\:]/.test(part))) {
    throw new Error('Ruta inválida: ' + path);
  }
  let target = root;
  for (const [index, part] of parts.entries()) {
    target = join(target, part);
    const entry = stat(target);
    if (!entry) return undefined;
    const last = index === parts.length - 1;
    if (last ? !entry.isFile() || entry.nlink !== 1 : !entry.isDirectory()) {
      throw new Error('No se puede sustituir un enlace o una ruta incompatible: ' + path);
    }
    if (last) return entry;
  }
}

function protectNotices(root, files) {
  if (!files['src/lib/legal.ts']) return;
  const conflict = path => {
    throw new Error('Posible aviso legal existente en ' + path + '. Se conserva el proyecto. Fusiona manualmente.');
  };
  function walk(dir) {
    for (const item of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = dir + '/' + item.name;
      if (item.isSymbolicLink()) conflict(path);
      if (item.isDirectory()) {
        walk(path);
        continue;
      }
      if (/^public\/(?:[^/]+\/)?legal(?:\/|$)/i.test(path)) conflict(path);
      if (!/\.(astro|mdx?|html?|[cm]?[jt]sx?)$/i.test(path)) continue;
      const route = path.replace(/^src\/pages\/|^public\//, '').replace(/\.[^.]+$/, '').replace(/\/index$/, '');
      const dynamic = /^(?:src\/pages|public)\//.test(path)
        && /^(?:[^/]+\/)?\[[^/]+\]$|\[\.\.\./.test(route);
      const custom = /legal|privacy|privacidad|cookies?|terms|condiciones|impressum|datenschutz|aviso/i.test(path);
      const target = Object.hasOwn(files, path);
      if (dynamic || custom) {
        if (!target) conflict(path);
      } else if (!target && !path.startsWith('src/pages/')) continue;
      const original = readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
      if (target && original === files[path]) continue;
      if (dynamic || custom || /#(?:terms|privacy|cookies)|privacidad|privacy|cookies?|aviso legal|condiciones de uso|\/legal\b/i.test(original)) conflict(path);
    }
  }
  walk('src');
  const publicDir = stat(join(root, 'public'));
  if (publicDir?.isSymbolicLink()) conflict('public');
  if (publicDir?.isDirectory()) walk('public');
}

export function planChanges(root, files) {
  if (!astroProject(root)) throw new Error('El destino ya no es un proyecto Astro.');
  protectNotices(root, files);
  return Object.keys(files).sort().map(path => {
    const entry = inspect(root, path);
    const action = !entry ? 'crear' : readFileSync(join(root, path)).equals(Buffer.from(files[path]))
      ? 'conservar' : 'reemplazar';
    return { path, action, stamp: signature(entry) };
  });
}

export async function overwrite(root, files, plan, ask = confirm) {
  const changes = plan.filter(item => item.action !== 'conservar');
  if (!changes.length) return;
  if (await ask('¿Sobrescribir los archivos indicados en ' + root + '?', false) !== true) throw cancelled;
  const verify = () => {
    if (JSON.stringify(planChanges(root, files)) !== JSON.stringify(plan)) {
      throw new Error('El destino cambió desde la revisión. Vuelve a ejecutar el asistente.');
    }
  };
  verify();
  const backup = mkdtempSync(join(dirname(root), basename(root) + '-backup-'));
  try {
    for (const { path, action } of changes) {
      if (action !== 'reemplazar') continue;
      const copy = join(backup, path);
      mkdirSync(dirname(copy), { recursive: true });
      copyFileSync(join(root, path), copy, constants.COPYFILE_EXCL);
    }
    writeFileSync(join(backup, 'changes.json'), JSON.stringify(changes.map(({ path, action }) =>
      ({ path, action })), null, 2) + '\n', { flag: 'wx' });
    verify();
    for (const { path, action, stamp } of changes) {
      const target = join(root, path);
      const entry = inspect(root, path);
      if (action === 'crear') {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, files[path], { flag: 'wx' });
      } else {
        if (signature(entry) !== stamp) {
          throw new Error('El archivo cambió durante la escritura: ' + path);
        }
        const temp = mkdtempSync(join(dirname(target), '.templates-'));
        const staged = join(temp, 'new');
        writeFileSync(staged, files[path], { flag: 'wx', mode: entry.mode });
        renameSync(staged, target);
        rmdirSync(temp);
      }
    }
    return backup;
  } catch (error) {
    throw new Error(error.message + '\nRevisa el estado del proyecto y la copia en ' + backup);
  }
}
