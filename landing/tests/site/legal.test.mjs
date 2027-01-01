import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { texts } from '../../src/lib/texts.ts';

const html = path => readFileSync('dist/' + path, 'utf8');
const sections = texts.legal.sections;

test('el aviso prerenderizado conserva la estructura y la política de rastreo', () => {
  const body = html('legal/index.html');
  assert.equal(body.match(/<main\b/g)?.length, 1);
  assert.equal(body.match(/<h1\b/g)?.length, 1);
  assert.match(body, /<h1[^>]*>Información legal<\/h1>/);
  assert.match(body, /name="robots" content="noindex"/);
  assert.doesNotMatch(body, /rel="canonical"/);
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  assert.deepEqual([...body.matchAll(/<h2 id="([^"]+)"/g)].map(match => match[1]), ['terms', 'privacy', 'cookies']);
  assert.deepEqual([...body.matchAll(/<h3[^>]*>([^<]+)</g)].map(match => match[1]),
    sections.flatMap(({ parts }) => parts.map(([title]) => title)));
  assert.deepEqual(sections.map(s => s.parts.length), [5, 6, 3]);
  assert.match(body, /<dl>/);
  assert.match(body, /astro:scroll-positions:/);
  assert.ok(body.includes(texts.legal.reviewed));
});

for (const path of ['index.html', 'legal/index.html', '404.html']) {
  test('enlaces públicos de ' + path, () => {
    const body = html(path);
    assert.equal(body.match(/name="astro-view-transitions-enabled"/g)?.length, 1);
    assert.match(body, /name="astro-view-transitions-fallback" content="swap"/);
    const footer = body.split('<footer')[1];
    assert.deepEqual([...footer.matchAll(/href="\/legal\/#([^"]+)"/g)].map(match => match[1]),
      ['terms', 'privacy', 'cookies']);
  });
}
