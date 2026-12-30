import { stdin, stdout } from 'node:process';
import { emitKeypressEvents, clearScreenDown, moveCursor } from 'node:readline';
import manifest from '../package.json' with { type: 'json' };

export const cancelled = new Error('Cancelado.');
const color = (code, text) => stdout.isTTY && !('NO_COLOR' in process.env)
  && process.env.TERM !== 'dumb' ? '\x1b[' + code + 'm' + text + '\x1b[0m' : text;
export const mint = text => color('1;96', text);
export const soft = text => color('90', text);
export const pink = text => color('1;95', text);
export const success = text => color('1;92', text);
export const error = text => color('1;91', text);
const descriptions = {
  UNLICENSED: 'UNLICENSED (declaración explícita)',
  github: 'GitHub', gitlab: 'GitLab', gitea: 'Gitea', gogs: 'Gogs (Drone CI)',
  auto: 'Detectar por URL HTTPS o SSH', ci: 'Integridad (pnpm run ci)',
  security: 'Seguridad (pnpm run security, requiere Docker en local)',
  robots: 'robots.txt.ts', sitemap: 'Sitemap XML', rss: 'RSS (/rss.xml)',
  dark: 'Modo oscuro del sistema', content: 'Content Collections',
  'open-graph': 'Open Graph', none: 'Ninguno',
  check: 'Astro Check (revisar TS 7)', eslint: 'ESLint (revisar TS 7)', svelte: 'Svelte (revisar TS 7)', static: 'Static (SSG)', server: 'Server (SSR)',
};

export function banner() {
  const logo = [
    '  ▀█▀ █▀▀ █▀▄▀█ █▀█ █   ▄▀█ ▀█▀ █▀▀ █▀',
    '   █  ██▄ █ ▀ █ █▀▀ █▄▄ █▀█  █  ██▄ ▄█',
  ];
  console.log();
  if (stdout.columns >= 42) {
    for (const line of logo) {
      console.log([...line].map((c, i) => color('38;5;' + [51, 45, 81, 111, 141, 177, 213][Math.floor(i / 6)], c)).join(''));
    }
  }
  console.log('  ' + pink('@marcvspt/') + mint('templates-astro') + soft(' v' + manifest.version) + '\n');
}

let active = false;
function start() {
  if (active) return;
  emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  active = true;
}

export function finish() {
  if (!active) return;
  active = false;
  stdin.pause();
  stdin.setRawMode(false);
}

export function input(label, fallback) {
  start();
  stdout.write(mint('  ◆ ') + label + soft(' (' + fallback + ') '));
  return new Promise((resolve, reject) => {
    let answer = '';
    function keypress(char, key) {
      if (!key) return;
      const stop = key.name === 'escape' || (key.ctrl && ['c', 'd'].includes(key.name));
      if (stop || ['return', 'enter'].includes(key.name)) {
        stdin.off('keypress', keypress);
        console.log();
        if (stop) reject(cancelled);
        else resolve(answer.trim() || fallback);
      } else if (key.name === 'backspace' && answer) {
        answer = answer.slice(0, -1);
        stdout.write('\b \b');
      } else if (char && !key.ctrl && !key.meta && /^[^\x00-\x1f\x7f]+$/.test(char)) {
        answer += char;
        stdout.write(char);
      }
    }
    stdin.on('keypress', keypress);
  });
}

// Una línea por opción para mantener el cursor estable incluso en terminales pequeñas.
export function menu(label, items, defaults, initial) {
  const multi = Array.isArray(defaults);
  const selected = new Set(defaults ?? []);
  let index = Math.max(0, items.indexOf(initial));
  console.log(mint('  ◆ ') + label);
  console.log(soft('  ↑ ↓ mover   ' + (multi ? 'espacio marcar   ' : '') + 'Enter aceptar   Esc salir'));
  start();
  function draw() {
    items.forEach((item, i) => {
      const mark = multi ? selected.has(item) ? '[x] ' : '[ ] ' : '';
      const line = (index === i ? '  › ' : '    ') + mark + (descriptions[item] ?? item)
        + (item === initial ? ' (detectado)' : '');
      const visible = line.slice(0, Math.max(1, stdout.columns - 1));
      console.log(index === i ? mint(visible) : selected.has(item) ? pink(visible) : visible);
    });
  }
  return new Promise((resolve, reject) => {
    function keypress(_, key) {
      if (!key) return;
      const stop = key.name === 'escape' || (key.ctrl && ['c', 'd'].includes(key.name));
      moveCursor(stdout, 0, -items.length);
      clearScreenDown(stdout);
      if (stop || ['return', 'enter'].includes(key.name)) {
        stdin.off('keypress', keypress);
        if (stop) return reject(cancelled);
        const value = multi ? [...selected] : items[index];
        console.log(success('  ✓ ') + (multi ? value.join(', ') || 'Ninguno' : value));
        resolve(value);
        return;
      }
      if (key.name === 'up') index = (index + items.length - 1) % items.length;
      if (key.name === 'down') index = (index + 1) % items.length;
      if (multi && key.name === 'space') {
        const item = items[index];
        if (selected.has(item)) selected.delete(item);
        else selected.add(item);
      }
      draw();
    }
    draw();
    stdin.on('keypress', keypress);
  });
}

export async function confirm(label, yes = false) {
  return await menu(label, yes ? ['Sí', 'No'] : ['No', 'Sí']) === 'Sí';
}
