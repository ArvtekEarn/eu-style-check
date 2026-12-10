import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from '../lib/vendor/fflate.js';
import { annotateDocx, docxText, readDocx, findParagraphs } from '../lib/docx.js';

const sample = readFileSync(new URL('./fixtures/sample.docx', import.meta.url));

// Text between commentRangeStart id and commentRangeEnd id, reading only w:t.
function anchored(xml, id) {
  const s = xml.indexOf(`<w:commentRangeStart w:id="${id}"/>`);
  const e = xml.indexOf(`<w:commentRangeEnd w:id="${id}"/>`);
  assert.ok(s >= 0 && e > s, `range ${id}`);
  return [...xml.slice(s, e).matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

test('reads paragraphs, runs split across formatting, tabs and tables', () => {
  const text = docxText(sample);
  assert.match(text, /On June 6th, 2016 the member states agreed/);
  assert.match(text, /Mr\. Smith\tsaid "the program works"/);
  assert.match(text, /Cost: 2,5 million euros/);
  assert.match(text, /AT&T <tags> & “quotes” stay escaped\./);
});

test('annotate: one comment per finding, each anchored on exactly the flagged text', () => {
  const res = annotateDocx(sample, { mode: 'standard', date: '2026-12-10T00:00:00Z' });
  assert.ok(res.findings.length >= 14, `found ${res.findings.length}`);
  const files = unzipSync(res.bytes);
  const xml = strFromU8(files['word/document.xml']);
  const comments = strFromU8(files['word/comments.xml']);
  assert.equal((comments.match(/<w:comment /g) || []).length, res.findings.length);
  assert.equal((xml.match(/<w:commentReference /g) || []).length, res.findings.length);
  const ids = [...comments.matchAll(/<w:comment w:id="(\d+)"/g)].map((m) => m[1]);
  res.findings.forEach((f, k) => assert.equal(anchored(xml, ids[k]), f.text, f.rule));
  // the cross-run finding (‘member st’ bold + ‘ates’ plain) keeps the bold part bold
  assert.match(xml, /<w:b\/><\/w:rPr><w:t xml:space="preserve">member st<\/w:t>/);
});

test('annotate keeps the document text identical', () => {
  const before = docxText(sample);
  const after = docxText(annotateDocx(sample).bytes);
  assert.equal(after, before);
});

test('annotate registers comments.xml in content types and relationships', () => {
  const files = unzipSync(annotateDocx(sample).bytes);
  assert.match(strFromU8(files['[Content_Types].xml']), /PartName="\/word\/comments\.xml"/);
  assert.match(strFromU8(files['word/_rels/document.xml.rels']), /relationships\/comments" Target="comments\.xml"/);
});

test('annotating twice appends to existing comments with fresh ids', () => {
  const once = annotateDocx(sample).bytes;
  const twice = annotateDocx(once);
  const comments = strFromU8(unzipSync(twice.bytes)['word/comments.xml']);
  const ids = [...comments.matchAll(/<w:comment w:id="(\d+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 2 * twice.findings.length);
});

test('clean paragraphs get no comment and escaping survives', () => {
  const res = annotateDocx(sample);
  const xml = strFromU8(unzipSync(res.bytes)['word/document.xml']);
  assert.match(xml, /AT&amp;T &lt;tags&gt; &amp; /);
  assert.ok(!res.findings.some((f) => /This sentence is fine/.test(f.text)));
});

test('paragraphs inside text boxes are skipped, outer paragraph not double-read', () => {
  const xml = '<w:body><w:p><w:r><w:t>Outer 25 %</w:t></w:r><w:r><mc:AlternateContent><w:txbxContent><w:p><w:r><w:t>Inner</w:t></w:r></w:p></w:txbxContent></mc:AlternateContent></w:r></w:p><w:p/></w:body>';
  const ps = findParagraphs(xml);
  assert.equal(ps.length, 1);
  assert.equal(xml.slice(ps[0].innerStart, ps[0].innerEnd), '<w:r><w:t>Inner</w:t></w:r>');
});

test('rejects files that are not Word documents', () => {
  assert.throws(() => readDocx(new Uint8Array([80, 75, 5, 6, ...new Array(18).fill(0)])), /Not a Word document/);
});

test('free limit: only the first N findings get comments, every finding is still reported', async () => {
  const full = annotateDocx(sample, { mode: 'standard', date: '2026-12-10T00:00:00Z' });
  const res = annotateDocx(sample, { mode: 'standard', date: '2026-12-10T00:00:00Z', maxComments: 5 });
  assert.equal(res.findings.length, full.findings.length);
  assert.equal(res.commented, 5);
  assert.equal(res.skipped, full.findings.length - 5);
  const files = unzipSync(res.bytes);
  const xml = strFromU8(files['word/document.xml']);
  assert.equal((strFromU8(files['word/comments.xml']).match(/<w:comment /g) || []).length, 5);
  assert.equal((xml.match(/<w:commentReference /g) || []).length, 5);
  assert.deepEqual(res.findings.map((f) => f.commented), full.findings.map((_, i) => i < 5));
  assert.equal(docxText(res.bytes), docxText(sample), 'text unchanged');
  const ids = [...strFromU8(files['word/comments.xml']).matchAll(/<w:comment w:id="(\d+)"/g)].map((m) => m[1]);
  res.findings.slice(0, 5).forEach((f, k) => assert.equal(anchored(xml, ids[k]), f.text, f.rule));
  const none = annotateDocx(sample, { mode: 'standard', maxComments: 0 });
  assert.equal(none.commented, 0);
  assert.equal(unzipSync(none.bytes)['word/comments.xml'], undefined);
  assert.equal(full.skipped, 0);
});
