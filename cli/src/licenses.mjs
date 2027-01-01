import { input, menu } from './ui.mjs';

export const spdx = ['MIT', 'Apache-2.0', 'BSD-3-Clause', 'ISC', 'MPL-2.0', 'GPL-3.0-only'];
export const licenses = ['none', 'UNLICENSED', ...spdx];
const needsHolder = new Set(['MIT', 'BSD-3-Clause', 'ISC']);

export async function licenseOptions(values, ask) {
  const choice = values.license ?? (ask ? await menu('Licencia del proyecto', licenses) : 'none');
  const license = licenses.find(id => id.toLowerCase() === choice.toLowerCase());
  if (!license) throw new Error('Licencia desconocida. Opciones: ' + licenses.join(', '));
  if (!needsHolder.has(license)) {
    if (values.holder !== undefined) throw new Error('--holder solo corresponde a MIT, BSD-3-Clause e ISC.');
    return { license };
  }
  const holder = (values.holder ?? (ask ? await input('Titular de los derechos', '') : '')).trim();
  if (!holder || holder.length > 160 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(holder)) {
    throw new Error('Indica el titular en una línea con --holder para ' + license + '.');
  }
  return { license, holder };
}

export function applyLicense(files, pkg, { license, holder }) {
  const names = {
    MIT: 'MIT License', 'Apache-2.0': 'Apache License 2.0', 'BSD-3-Clause': 'BSD 3-Clause License',
    ISC: 'ISC License', 'MPL-2.0': 'Mozilla Public License 2.0', 'GPL-3.0-only': 'GNU General Public License v3.0 only',
  };
  files['src/lib/legal.ts'] = files['src/lib/legal.ts']
    .replace("name: '', reserved: false", "name: '" + (names[license] ?? '') + "', reserved: " + (license === 'UNLICENSED'));
  const source = files['licenses/' + license + '.txt'];
  for (const id of spdx) delete files['licenses/' + id + '.txt'];
  if (license === 'none') {
    delete pkg.license;
    return;
  }
  pkg.license = license;
  if (license === 'UNLICENSED') return;
  if (!source) throw new Error('Falta el texto SPDX de ' + license);
  files.LICENSE = needsHolder.has(license)
    ? source.replace('<year>', String(new Date().getUTCFullYear())).replace(/<copyright holders>|<owner>/, () => holder)
    : source;
  files['public/LICENSE'] = files.LICENSE;
}

export function licenseGuide(license) {
  if (license === 'none') return 'Sin licencia declarada en el manifiesto.';
  if (license === 'UNLICENSED') return 'El manifiesto declara `UNLICENSED`. El proyecto no concede una licencia de uso.';
  return 'El proyecto se distribuye bajo [' + license + '](LICENSE).';
}
