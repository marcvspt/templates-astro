const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
export const publicPath = (path: string) => base + path;
export const localPath = (path: string) => path.slice(base.length) || '/';
export const legalPath = (home: string) => publicPath(home + 'legal/');
export const isLegal = (path: string, home: string) =>
  path.replace(/\/$/, '') === legalPath(home).slice(0, -1);
