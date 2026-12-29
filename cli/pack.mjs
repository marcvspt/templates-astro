import { writeFileSync } from 'node:fs';
import { sources } from './src/sources.mjs';

writeFileSync(new URL('./templates.json', import.meta.url), JSON.stringify(sources()));
