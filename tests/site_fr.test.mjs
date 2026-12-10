// French SEO pages: every French rule on one page, every example real (flagged before, clean after), build output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check } from '../lib/check.js';
import { RULES_FR } from '../lib/rules_fr.js';
import { FAMILIES_FR } from '../tools/site/families_fr.mjs';
import { build, examplesOf, BASE } from '../tools/build_site.mjs';

test('every French rule belongs to exactly one French page', () => {
  assert.deepEqual(FAMILIES_FR.flatMap((f) => f.rules).sort(), RULES_FR.map((r) => r.id).sort());
});

for (const fam of FAMILIES_FR) {
  test(`exemples réels: ${fam.slug}`, () => {
    for (const e of examplesOf(fam, 'fr')) {
      assert.ok(e.found.some((f) => fam.rules.includes(f.rule)), `pas signalé: ${e.before}`);
      assert.notEqual(e.after, e.before);
      const left = check(e.after, { mode: e.mode, lang: 'fr', minSeverity: 'info' }).filter((f) => fam.rules.includes(f.rule));
      assert.deepEqual(left.map((f) => `${f.rule}: ${f.text}`), [], `«après» encore signalé: ${e.after}`);
    }
    assert.ok(fam.title.length <= 100 && fam.description.length <= 230, `title ${fam.title.length} / description ${fam.description.length}`);
  });
}

test('build: French pages, hreflang, canonical URLs in the sitemap, French checker loads the shared app', () => {
  const dir = mkdtempSync(join(tmpdir(), 'esc-site-fr-'));
  build(dir);
  const sm = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  for (const p of ['fr/', 'fr/regles/', ...FAMILIES_FR.map((f) => `fr/regles/${f.slug}/`)]) {
    assert.ok(sm.includes(`<loc>${BASE}${p}</loc>`), p);
    const html = readFileSync(join(dir, p, 'index.html'), 'utf8');
    assert.ok(html.includes('<html lang="fr">'), `${p} lang`);
    assert.ok(html.includes(`<link rel="canonical" href="${BASE}${p}">`), `${p} canonical`);
  }
  for (const f of FAMILIES_FR) {
    const html = readFileSync(join(dir, `fr/regles/${f.slug}/index.html`), 'utf8');
    assert.ok(html.includes('href="../../#mode='), 'lien d’essai vers le vérificateur français');
    assert.ok(html.includes('href="https://style-guide.europa.eu/fr/content/'), 'lien vers le Code');
  }
  const fr = readFileSync(join(dir, 'fr/index.html'), 'utf8');
  assert.ok(fr.includes('<script type="module" src="../app.js">') && existsSync(join(dir, 'app.js')));
  assert.ok(fr.includes(`hreflang="en" href="${BASE}"`));
  assert.ok(readFileSync(join(dir, 'index.html'), 'utf8').includes(`hreflang="fr" href="${BASE}fr/"`));
  assert.ok(existsSync(join(dir, 'lib/rules_fr.js')), 'rules_fr.js shipped (check.js imports it)');
});
