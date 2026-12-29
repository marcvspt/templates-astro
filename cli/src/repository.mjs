import { confirm, input, menu } from './ui.mjs';

export const platforms = { github: 'GitHub', gitlab: 'GitLab', gitea: 'Gitea', gogs: 'Gogs', none: 'Sin plataforma' };
const publicHosts = new Map([
  ['github.com', 'github'], ['ssh.github.com', 'github'],
  ['gitlab.com', 'gitlab'], ['altssh.gitlab.com', 'gitlab'],
  ['gitea.com', 'gitea'],
]);

// Solo se usa el dominio. Nunca consultar el remoto de la carpeta padre ni guardar la URL.
function hostOf(value) {
  let url;
  try {
    url = new URL(value.replace(/^git@([^/:]+):/, 'ssh://git@$1/'));
  } catch {
    throw new Error('Indica una URL HTTPS o SSH del repositorio.');
  }
  if (!['https:', 'ssh:'].includes(url.protocol) || url.password || url.search || url.hash
    || (url.username && (url.protocol !== 'ssh:' || url.username !== 'git'))
    || url.pathname.split('/').filter(Boolean).length < 2) {
    throw new Error('Usa una URL de repositorio sin tokens, contraseñas ni parámetros.');
  }
  return url.hostname;
}

export async function repository(v, ask, choose) {
  let remote = v.repo;
  let provider = v.provider;
  if (provider === undefined && remote === undefined && ask) {
    provider = await menu('¿Dónde alojas el repositorio?', ['github', 'gitlab', 'gitea', 'gogs', 'auto', 'none']);
    if (provider === 'auto') {
      remote = await input('URL HTTPS o SSH sin credenciales', '');
      provider = undefined;
    }
  }
  const host = remote === undefined ? undefined : hostOf(remote);
  const label = host?.split('.')[0];
  const detected = publicHosts.get(host) ?? (['github', 'gitlab', 'gitea', 'gogs'].includes(label) ? label : undefined);
  if (host && provider === undefined) {
    if (ask) {
      provider = await menu(detected ? 'Confirma o cambia la plataforma' : 'Elige la plataforma de tu dominio',
        Object.keys(platforms), undefined, detected);
    } else if (!detected) {
      throw new Error('Dominio propio. Indica --provider github, gitlab, gitea o gogs.');
    }
  }
  provider ??= detected ?? 'github';
  if (!Object.hasOwn(platforms, provider)) throw new Error('Plataforma desconocida. Consulta --help.');
  if (provider === 'none') {
    if (v['self-hosted'] || (v.workflows !== undefined && v.workflows !== 'none')) {
      throw new Error('Sin plataforma no se puede configurar un repositorio ni sus flujos.');
    }
    return { provider, selfHosted: false, workflows: [] };
  }
  const ownDomain = host ? !publicHosts.has(host) : provider === 'gitea';
  const selfHosted = Boolean(v['self-hosted'] || provider === 'gogs'
    || (ask ? await confirm('¿Es una instancia autoalojada?', ownDomain) : ownDomain));
  const workflows = await choose('workflows', 'Comprobaciones antes del despliegue',
    ['ci', 'security'], ['ci', 'security']);
  return { provider, selfHosted, workflows };
}

export function platformName(o) {
  return platforms[o.provider] + (o.selfHosted ? ' (autoalojado)' : '');
}
