import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export function security(root, run = spawnSync, exists = existsSync) {
  const info = run('docker', ['info'], { stdio: 'ignore', timeout: 15000 });
  if (info.error?.code === 'ENOENT') throw new Error('Docker no está instalado o no está en el PATH. Instala Docker y ponlo en ejecución.');
  if (info.status !== 0) throw new Error('Docker no responde. Inicia Docker Desktop o el servicio Docker y comprueba los permisos con docker info.');
  if (!exists('pnpm-lock.yaml')) throw new Error('Falta pnpm-lock.yaml. Ejecuta pnpm install antes de la auditoría.');
  if (!exists(resolve(root, '.git'))) throw new Error('Se requiere un repositorio Git en ' + root + ' para analizar el historial.');
  const git = (args, allowUnborn = false) => {
    const result = run('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (allowUnborn && result.status === 1) return '';
    if (result.error || result.status !== 0) throw new Error('Comprueba que Git esté instalado y que el repositorio sea accesible.');
    return result.stdout.trimEnd();
  };
  const head = git(['rev-parse', '--verify', '--quiet', 'HEAD'], true);
  const failures = [];
  function check(label, command, args, stdio = 'inherit') {
    console.log('> ' + label);
    const result = run(command, args, { stdio });
    if (result.stdout) {
      for (const line of result.stdout.toString().split('\n').filter(Boolean)) {
        // Solo se muestran metadatos, incluso si Docker devuelve una línea inesperada.
        let finding;
        try { finding = JSON.parse(line); } catch { continue; }
        const data = finding?.SourceMetadata?.Data;
        const source = data?.Git ?? data?.Filesystem;
        console.error(JSON.stringify({ detector: finding?.DetectorName, file: source?.file, commit: source?.commit }));
      }
    }
    if (result.error || result.status !== 0) {
      failures.push(label + ' (' + (result.error?.code ?? result.status ?? result.signal) + ')');
    }
  }
  const audit = ['audit', '--audit-level', 'high'];
  if (process.platform === 'win32') check('pnpm audit', 'cmd.exe', ['/d', '/c', 'pnpm', ...audit]);
  else check('pnpm audit', 'pnpm', audit);

  const docker = ['run', '--rm', '-v', root + ':/repo:ro'];
  check('Bearer', 'docker', [...docker, 'ghcr.io/bearer/bearer:2.1.3-amd64',
    'scan', '/repo', '--no-extract', '--disable-version-check']);

  // Descartar los resultados crudos, que pueden incluir credenciales.
  const scan = (label, args) => check(label, 'docker', [...docker, '--network', 'none',
    '-e', 'GIT_CONFIG_COUNT=1', '-e', 'GIT_CONFIG_KEY_0=safe.directory', '-e', 'GIT_CONFIG_VALUE_0=/repo',
    'ghcr.io/trufflesecurity/trufflehog:3.101.0', ...args,
    '--no-update', '--no-verification', '--fail', '--fail-on-scan-errors', '--json'], ['ignore', 'pipe', 'inherit']);
  if (head) scan('TruffleHog (historial)', ['git', 'file:///repo', '--branch', head]);
  else console.log('Git aún no tiene commits. Se revisarán los archivos locales.');
  const tracked = head ? git(['diff', '--name-only', '--diff-filter=ACMRT', '-z', 'HEAD'])
    : git(['ls-files', '--cached', '-z']);
  const untracked = git(['ls-files', '--others', '--exclude-standard', '-z']);
  const pending = [tracked, untracked].flatMap(list => list.split('\0').filter(Boolean));
  for (let i = 0; i < pending.length; i += 50) {
    scan('TruffleHog (cambios locales)', ['filesystem', ...pending.slice(i, i + 50).map(path => '/repo/' + path)]);
  }
  if (failures.length) throw new Error('Falló seguridad en ' + failures.join(', ') + '. Revisa los hallazgos o errores de ejecución.');
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 2) throw new Error('Este comando no admite argumentos.');
    security(resolve(import.meta.dirname, '..'));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
