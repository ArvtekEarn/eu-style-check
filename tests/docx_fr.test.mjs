// French mode on a .docx: comments anchored on the exact text, French comment wording, English paragraph skipped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from '../lib/vendor/fflate.js';
import { annotateDocx, docxText } from '../lib/docx.js';

const sample = readFileSync(new URL('./fixtures/sample_fr.docx', import.meta.url));
const dec = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function anchored(xml, id) {
  const s = xml.indexOf(`<w:commentRangeStart w:id="${id}"/>`);
  const e = xml.indexOf(`<w:commentRangeEnd w:id="${id}"/>`);
  assert.ok(s >= 0 && e > s, `range ${id}`);
  return dec([...xml.slice(s, e).matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(''));
}

test('fr annotate: one comment per finding, anchored on the flagged text, French wording with the Code point', () => {
  const res = annotateDocx(sample, { lang: 'fr', mode: 'standard', date: '2026-12-10T00:00:00Z' });
  const rules = res.findings.map((f) => f.rule);
  for (const r of ['fr-premier-du-mois', 'fr-institution-minuscule', 'fr-monnaie-avant-montant', 'fr-etat-accent', 'fr-espace-avant-ponctuation',
    'fr-pourcentage-espace', 'fr-heure', 'fr-ordre-protocolaire', 'fr-tournures', 'fr-guillemets-droits', 'fr-abreviations-monnaie']) assert.ok(rules.includes(r), r);
  const files = unzipSync(res.bytes);
  const xml = strFromU8(files['word/document.xml']);
  const comments = dec(strFromU8(files['word/comments.xml']));
  const ids = [...comments.matchAll(/<w:comment w:id="(\d+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, res.findings.length);
  res.findings.forEach((f, k) => assert.equal(anchored(xml, ids[k]), f.text, f.rule));
  assert.match(comments, /\[Code de rédaction 6\.4\] Code \(convention interinstitutionnelle\): pas d’espace avant/);
  assert.match(comments, /\[Code de rédaction annexe A3\] Le premier jour du mois/);
  assert.match(comments, /Suggestion: «1er janvier»\./);
  // the cross-run finding («commission europ» + bold «europ» + «éenne») keeps the bold run bold
  assert.match(xml, /<w:b\/><\/w:rPr><w:t(?: xml:space="preserve")?>europ<\/w:t>/);
});

test('fr annotate: English paragraph skipped, text unchanged, clean lines untouched', () => {
  const res = annotateDocx(sample, { lang: 'fr' });
  assert.equal(docxText(res.bytes), docxText(sample));
  const text = docxText(sample);
  const en = text.split('\n').findIndex((l) => l.startsWith('The Commission adopted'));
  assert.ok(en >= 0);
  assert.ok(res.findings.every((f) => f.paragraph !== en + 1), 'no finding in the English paragraph');
  assert.ok(!res.findings.some((f) => /Cette phrase est correcte/.test(text.split('\n')[f.paragraph - 1] || '')));
});

test('fr annotate respects the free limit', () => {
  const res = annotateDocx(sample, { lang: 'fr', maxComments: 5 });
  assert.equal(res.commented, 5);
  assert.ok(res.skipped > 0 && res.findings.length === res.commented + res.skipped);
});

test('English annotate of the same file does not run French rules', () => {
  const res = annotateDocx(sample, {});
  assert.ok(res.findings.every((f) => !f.rule.startsWith('fr-')));
});
