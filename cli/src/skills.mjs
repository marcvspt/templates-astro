import { execFileSync } from 'node:child_process';
import { cancelled, confirm, finish } from './ui.mjs';

const choices = [
  ['¿Quieres elegir e instalar skills con AutoSkills de midudev?', ['autoskills']],
  ['¿Quieres instalar security-audit de Cloudflare?', ['skills', 'add', 'cloudflare/security-audit-skill', '--skill', 'security-audit']],
];

function runInstaller(root, args) {
  // Solo argumentos fijos. La ruta del proyecto se pasa como directorio de trabajo.
  const windows = process.platform === 'win32';
  execFileSync(windows ? 'cmd.exe' : 'pnpx', windows ? ['/d', '/c', 'pnpx', ...args] : args,
    { cwd: root, stdio: 'inherit' });
}

export async function offerSkills({ root, ask, dry }, prompt = confirm, run = runInstaller, warn = console.warn) {
  if (!ask || dry) return;
  for (const [question, args] of choices) {
    let accepted;
    try {
      accepted = await prompt(question, false);
    } catch (error) {
      if (error === cancelled) return;
      throw error;
    } finally {
      // Devolver el teclado al instalador interactivo antes de iniciarlo.
      finish();
    }
    if (!accepted) continue;
    try {
      run(root, args);
    } catch {
      warn('  El instalador no terminó correctamente. Puedes reintentarlo desde el proyecto con pnpx ' + args.join(' '));
    }
  }
}
