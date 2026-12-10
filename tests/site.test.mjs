import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check } from '../lib/check.js';
import { RULES } from '../lib/rules.js';
import { FAMILIES } from '../tools/site/families.mjs';
import { FAMILIES_FR } from '../tools/site/families_fr.mjs';
import { build, examplesOf, BASE } from '../tools/build_site.mjs';

test('every rule belongs to exactly one family page', () => {
  const ids = FAMILIES.flatMap((f) => f.rules);
  assert.deepEqual([...ids].sort(), RULES.map((r) => r.id).sort());
});

for (const fam of FAMILIES) {
  test(`examples are real: ${fam.slug}`, () => {
    for (const e of examplesOf(fam)) {
      assert.ok(e.found.some((f) => fam.rules.includes(f.rule)), `not flagged: ${e.before}`);
      assert.notEqual(e.after, e.before);
      const left = check(e.after, { mode: e.mode, minSeverity: 'info' }).filter((f) => fam.rules.includes(f.rule));
      assert.deepEqual(left.map((f) => f.rule), [], `after still flagged: ${e.after}`);
    }
    assert.ok(fam.title.length <= 100 && fam.description.length <= 230, 'title/description length');
  });
}

test('build: pages, canonical URLs, sitemap, working imports', () => {
  const dir = mkdtempSync(join(tmpdir(), 'esc-site-'));
  const r = build(dir);
  assert.equal(r.pages, FAMILIES.length + 2 + FAMILIES_FR.length + 2); // English pages + French pages (fr/, fr/regles/, one per family)
  const sm = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  assert.equal((sm.match(/<loc>/g) || []).length, r.pages);
  for (const f of FAMILIES) {
    const html = readFileSync(join(dir, `rules/${f.slug}/index.html`), 'utf8');
    assert.ok(sm.includes(`<loc>${BASE}rules/${f.slug}/</loc>`));
    assert.ok(html.includes(`<link rel="canonical" href="${BASE}rules/${f.slug}/">`));
    assert.ok(html.includes('<title>'), 'title');
    assert.ok(html.includes('href="../../#mode='), 'try link');
  }
  const app = readFileSync(join(dir, 'app.js'), 'utf8');
  assert.ok(!app.includes("'../lib/"), 'imports rewritten');
  for (const m of app.matchAll(/from '\.\/([^']+)'/g)) assert.ok(existsSync(join(dir, m[1])), m[1]);
  assert.ok(readFileSync(join(dir, 'index.html'), 'utf8').includes(`<link rel="canonical" href="${BASE}">`));
  assert.ok(existsSync(join(dir, '.nojekyll')));
});
