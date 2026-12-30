import { confirm, input } from './ui.mjs';

export async function rateOptions(values, ask, adapter) {
  const configured = values['rate-points'] !== undefined || values['rate-window'] !== undefined;
  if (values['no-rate-limit'] && (values['rate-limit'] || configured)) {
    throw new Error('No combines --no-rate-limit con opciones de límite.');
  }
  const enabled = values['rate-limit'] || configured || (ask && adapter !== 'none'
    && !values['no-rate-limit'] && await confirm('¿Limitar las solicitudes dinámicas con rate-limiter-flexible?'));
  if (!enabled) return null;
  if (adapter === 'none') throw new Error('El límite requiere un adaptador y rutas bajo demanda.');

  async function amount(key, label) {
    const raw = values[key] ?? (ask ? await input(label, '60') : '60');
    if (!/^[1-9]\d*$/.test(raw) || !Number.isSafeInteger(Number(raw) * 1000)) {
      throw new Error('--' + key + ' requiere un entero positivo dentro del rango seguro.');
    }
    return Number(raw);
  }
  return {
    points: await amount('rate-points', 'Solicitudes por IP y por instancia'),
    duration: await amount('rate-window', 'Ventana en segundos'),
  };
}

export function addRateLimit(files, pkg, { rateLimit, dev }) {
  pkg.dependencies['rate-limiter-flexible'] = '11.10.0';
  // Importar únicamente los módulos usados evita cargar los clientes de otros almacenes.
  files['src/lib/types/rate-limiter.d.ts'] = `declare module 'rate-limiter-flexible/lib/RateLimiterMemory.js' {
  const RateLimiterMemory: typeof import('rate-limiter-flexible').RateLimiterMemory;
  export default RateLimiterMemory;
}

declare module 'rate-limiter-flexible/lib/RateLimiterRes.js' {
  const RateLimiterRes: typeof import('rate-limiter-flexible').RateLimiterRes;
  export default RateLimiterRes;
}
`;
  files['src/lib/server/rate-limit.ts'] = `import RateLimiterMemory from 'rate-limiter-flexible/lib/RateLimiterMemory.js';
import RateLimiterRes from 'rate-limiter-flexible/lib/RateLimiterRes.js';

// Contador local a esta instancia. Sustituir el almacén si se necesita una cuota compartida.
const limiter = new RateLimiterMemory({
  points: ${rateLimit.points},
  duration: ${rateLimit.duration},
});

export async function checkRateLimit(address: string, store = limiter): Promise<Response | null> {
  try {
    await store.consume(address);
    return null;
  } catch (result) {
    if (!(result instanceof RateLimiterRes)) throw result;
    const seconds = Math.max(1, Math.ceil(result.msBeforeNext / 1000));
    return new Response(null, {
      status: 429,
      headers: { 'Retry-After': String(seconds), 'Cache-Control': 'no-store' },
    });
  }
}
`;
  files['src/middleware.ts'] = `import { defineMiddleware } from 'astro:middleware';
import { checkRateLimit } from '@/lib/server/rate-limit.ts';

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered) return next();
  const response = await checkRateLimit(context.clientAddress);
  return response ?? next();
});
`;
  const vitest = dev.includes('vitest');
  if (!vitest && !dev.includes('node:test')) return;
  const path = vitest ? 'tests/unit/rate-limit.test.ts' : 'tests/unit/rate-limit.test.mjs';
  files[path] = `import assert from 'node:assert/strict';
import { test } from '${vitest ? 'vitest' : 'node:test'}';
import RateLimiterMemory from 'rate-limiter-flexible/lib/RateLimiterMemory.js';
import { checkRateLimit } from '../../src/lib/server/rate-limit.ts';

test('limita por dirección y comunica el tiempo de espera', async () => {
  const store = new RateLimiterMemory({ points: 1, duration: 60 });
  assert.equal(await checkRateLimit('192.0.2.1', store), null);
  const blocked = await checkRateLimit('192.0.2.1', store);
  assert.ok(blocked);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Cache-Control'), 'no-store');
  const wait = Number(blocked.headers.get('Retry-After'));
  assert.ok(wait >= 1 && wait <= 60);
  assert.equal(await checkRateLimit('192.0.2.2', store), null);
});
`;
}

export function rateGuide({ rateLimit, output }) {
  if (!rateLimit) return ['', '### Límites de solicitudes', '',
    'Sin límites configurados. Si se necesitan, usa `rate-limiter-flexible` en la aplicación salvo petición expresa del propietario de usar el alojamiento.'];
  return [
    '', '### Límites de solicitudes', '',
    'El middleware de Astro aplica `rate-limiter-flexible` con ' + rateLimit.points
      + ' solicitudes por IP cada ' + rateLimit.duration + ' segundos por instancia. La cuota se comparte entre rutas bajo demanda.',
    'El exceso devuelve HTTP 429 con `Retry-After` en segundos. Ajusta la política en `src/lib/server/rate-limit.ts`.',
    ...(output === 'static' ? ['La base estática no consume cuota. El límite se aplica al añadir rutas con `prerender = false`.'] : []),
    'Comprueba que el adaptador entregue la IP correcta mediante `context.clientAddress` detrás del proxy.',
    'La memoria se reinicia con el proceso. Para una cuota global entre instancias configura un almacén compartido de la misma biblioteca.',
    'Mantén el control en la aplicación salvo petición explícita del propietario de delegarlo en el alojamiento.',
  ];
}
