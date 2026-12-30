import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

export function ciSteps(scripts, remote) {
  const steps = ['install --frozen-lockfile'];
  for (const name of ['lint', 'test', 'build', 'test:site']) {
    if (scripts[name]) steps.push('run ' + name);
  }
  if (scripts['test:e2e']) {
    steps.push(remote ? 'exec playwright install --with-deps chromium' : 'exec playwright install chromium');
    steps.push('run test:e2e');
  }
  return steps;
}

export function ci(scripts, run = spawnSync, exists = existsSync) {
  if (Number(process.versions.node.split('.')[0]) < 26) throw new Error('Instala Node.js 26 o posterior.');
  if (!exists('pnpm-lock.yaml')) throw new Error('Falta pnpm-lock.yaml. Ejecuta pnpm install y versiona el lockfile.');
  const windows = process.platform === 'win32';
  for (const step of ciSteps(scripts, process.env.CI === 'true')) {
    console.log('> pnpm ' + step);
    const args = step.split(' ');
    const result = run(windows ? 'cmd.exe' : 'pnpm', windows ? ['/d', '/c', 'pnpm', ...args] : args,
      { stdio: 'inherit' });
    if (result.error) throw new Error('No se pudo iniciar pnpm. Comprueba la instalación y el PATH. ' + result.error.message);
    if (result.status !== 0) {
      const hint = step.includes('playwright') || step === 'run test:e2e'
        ? ' Comprueba las dependencias de Chromium y el puerto 4321.' : '';
      throw new Error('Falló pnpm ' + step + '.' + hint);
    }
  }
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 2) throw new Error('Este comando no admite argumentos.');
    ci(JSON.parse(readFileSync('package.json', 'utf8')).scripts);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
