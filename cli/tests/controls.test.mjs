import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ci, ciSteps } from '../../scripts/ci.mjs';
import { security } from '../../scripts/security.mjs';

const present = () => true;

test('los scripts personalizados de la biblioteca cargan archivos versionados', () => {
  for (const folder of ['cli', 'landing']) {
    const root = new URL('../../' + folder + '/', import.meta.url);
    const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
    for (const [name, command] of Object.entries(pkg.scripts)) {
      if (['dev', 'build', 'preview', 'check', 'astro'].includes(name)) continue;
      const file = name.startsWith('test') ? '../scripts/test.env' : '../scripts/public.env';
      assert.ok(command.startsWith('node --env-file=' + file + ' '), command);
      const content = readFileSync(new URL(file, root), 'utf8');
      if (name === 'test') assert.equal(content.trim(), 'NODE_ENV=test');
    }
  }
});

test('los Actions de la biblioteca ejecutan los controles de ambos productos', () => {
  for (const key of ['ci', 'security']) {
    const workflow = readFileSync(new URL('../../.github/workflows/' + key + '.yml', import.meta.url), 'utf8');
    assert.ok(workflow.includes('project: [cli, landing]'));
    assert.ok(workflow.includes('pnpm run ' + key));
    for (const folder of ['cli', 'landing']) {
      const pkg = JSON.parse(readFileSync(new URL('../../' + folder + '/package.json', import.meta.url), 'utf8'));
      assert.equal(pkg.scripts[key], 'node --env-file=../scripts/public.env ../scripts/' + key + '.mjs');
      assert.deepEqual(ciSteps(pkg.scripts), ['install --frozen-lockfile',
        ...(folder === 'cli' ? ['run test'] : ['run build', 'run test:site'])]);
    }
  }
});

test('integridad exige lockfile y se detiene al primer fallo', () => {
  assert.throws(() => ci({}, assert.fail, () => false), /pnpm-lock.yaml/);
  const calls = [];
  assert.throws(() => ci({ test: 'unit', build: 'build' }, (_, args) => {
    calls.push(args.slice(-2));
    return { status: args.includes('test') ? 1 : 0 };
  }, present), /Falló pnpm run test/);
  assert.deepEqual(calls, [['install', '--frozen-lockfile'], ['run', 'test']]);
});

test('seguridad distingue instalación, servicio y requisitos del proyecto', () => {
  assert.throws(() => security('.', () => ({ error: { code: 'ENOENT' } })), /Instala Docker/);
  assert.throws(() => security('.', () => ({ status: 1 })), /Inicia Docker/);
  assert.throws(() => security('.', () => ({ status: 0 }), () => false), /pnpm-lock.yaml/);
  assert.throws(() => security('.', () => ({ status: 0 }), path => path === 'pnpm-lock.yaml'), /repositorio Git/);
});

test('seguridad revisa cambios locales y propaga hallazgos sin usar la red en TruffleHog', () => {
  const calls = [];
  assert.throws(() => security('project folder', (command, args, options) => {
    if (command === 'git') {
      const output = { 'rev-parse': 'abc', diff: 'a b.ts\0', 'ls-files': 'new.ts\0' };
      return { status: 0, stdout: output[args[0]] };
    }
    calls.push(args);
    if (args.includes('--json')) {
      assert.equal(options.stdio[1], 'pipe');
      assert.ok(args.includes('--no-verification') && args.includes('--fail-on-scan-errors'));
      assert.equal(args[args.indexOf('--network') + 1], 'none');
    }
    return { status: args.includes('filesystem') ? 183 : 0 };
  }, present), /TruffleHog.*183/);
  assert.equal(calls[0][0], 'info');
  assert.deepEqual(calls[1].slice(-3), ['audit', '--audit-level', 'high']);
  assert.ok(calls[2].includes('project folder:/repo:ro'));
  assert.ok(calls[3].includes('file:///repo'));
  assert.ok(calls[4].includes('/repo/a b.ts') && calls[4].includes('/repo/new.ts'));
});

test('antes del primer commit se revisan los archivos del índice y los nuevos', () => {
  const scans = [];
  security('.', (command, args) => {
    if (command === 'git') {
      if (args[0] === 'rev-parse') return { status: 1 };
      return { status: 0, stdout: args.includes('--cached') ? 'index.ts\0' : 'new.ts\0' };
    }
    if (args.includes('--json')) scans.push(args);
    return { status: 0 };
  }, present);
  assert.equal(scans.length, 1);
  assert.ok(scans[0].includes('filesystem'));
  assert.ok(scans[0].includes('/repo/index.ts') && scans[0].includes('/repo/new.ts'));
});
