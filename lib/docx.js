// Read a .docx and write the findings back as Word comments anchored on the exact text.
// Works in Node and in the browser (fflate for zip). Nothing leaves the machine.
import { unzipSync, zipSync, strFromU8, strToU8 } from './vendor/fflate.js';
import { check, looksEnglish, looksFrench } from './check.js';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const COMMENTS_CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml';
const COMMENTS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments';

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
const encode = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Find innermost <w:p> elements (paragraphs that contain no nested paragraph, e.g. no text box).
export function findParagraphs(xml) {
  const tag = /<(\/?)w:p(?=[\s>/])([^>]*?)(\/?)>/g;
  const stack = [], out = [];
  let m;
  while ((m = tag.exec(xml))) {
    if (m[3] === '/') continue; // <w:p/> empty paragraph
    if (!m[1]) stack.push({ start: m.index, inner: m.index + m[0].length, nested: false });
    else {
      const p = stack.pop();
      if (!p) continue;
      if (stack.length) stack[stack.length - 1].nested = true;
      if (!p.nested) out.push({ start: p.start, innerStart: p.inner, innerEnd: m.index, end: m.index + m[0].length });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// Runs of a paragraph with their text. A run is "simple" when it holds only an optional rPr and one w:t.
export function paragraphRuns(pxml) {
  const runs = [];
  const re = /<w:r(?=[\s>])[^>]*>[\s\S]*?<\/w:r>/g;
  const piece = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:t\s*\/>|<w:(tab|br|cr|noBreakHyphen|softHyphen|sym)\b[^>]*?\/>/g;
  let m, pos = 0;
  while ((m = re.exec(pxml))) {
    const x = m[0];
    let text = '';
    const kids = [];
    let t;
    piece.lastIndex = 0;
    while ((t = piece.exec(x))) {
      let k = '';
      if (!t[2]) k = decode(t[1] || '');
      else if (t[2] === 'tab') k = '\t';
      else if (t[2] === 'br' || t[2] === 'cr') k = ' ';
      else if (t[2] === 'noBreakHyphen') k = '‑';
      kids.push({ xml: t[0], isT: !t[2], text: k, from: text.length, to: text.length + k.length });
      text += k;
    }
    // Splittable: <w:r attrs> [rPr] then only text-like children (t, tab, br, cr, hyphens).
    const sm = /^<w:r((?:\s[^>]*)?)>\s*(<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>)?([\s\S]*)<\/w:r>$/.exec(x);
    const rest = sm ? sm[3].replace(piece, '').replace(/<w:lastRenderedPageBreak\/>/g, '').trim() : 'x';
    runs.push({ start: m.index, end: m.index + x.length, xml: x, text, from: pos, to: pos + text.length, kids,
      simple: !!sm && rest === '' && !/w:sym/.test(sm[3]), attrs: sm ? sm[1] : '', rPr: sm ? (sm[2] || '') : '' });
    pos += text.length;
  }
  return runs;
}

export function readDocx(bytes) {
  const files = unzipSync(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  if (!files['word/document.xml']) throw new Error('Not a Word document (word/document.xml missing)');
  const xml = strFromU8(files['word/document.xml']);
  const paragraphs = findParagraphs(xml).map((p) => {
    const inner = xml.slice(p.innerStart, p.innerEnd);
    const runs = paragraphRuns(inner);
    return { ...p, text: runs.map((r) => r.text).join(''), runs };
  });
  return { files, xml, paragraphs };
}

/** Plain text of a .docx: one line per paragraph. */
export function docxText(bytes) {
  return readDocx(bytes).paragraphs.map((p) => p.text).join('\n');
}

// The part [a, b) of a splittable run (offsets relative to the run), as a run with the same properties.
function runPart(r, a, b) {
  let kids = '';
  for (const k of r.kids) {
    if (k.isT) {
      const s = Math.max(a, k.from), e = Math.min(b, k.to);
      if (e > s) kids += `<w:t xml:space="preserve">${encode(k.text.slice(s - k.from, e - k.from))}</w:t>`;
    } else if (k.to > k.from ? k.from >= a && k.to <= b : k.from >= a && k.from < b) kids += k.xml;
  }
  return kids ? `<w:r${r.attrs}>${r.rPr}${kids}</w:r>` : '';
}

// Rebuild one paragraph's inner XML with comment ranges. marks: [{at, kind:'start'|'end', id}]
function markParagraph(inner, runs, marks) {
  const textRuns = runs.filter((r) => r.to > r.from);
  if (!textRuns.length) return inner;
  // Snap marks inside non-simple runs to the run edges.
  for (const mk of marks) {
    const r = textRuns.find((x) => (mk.kind === 'start' ? mk.at >= x.from && mk.at < x.to : mk.at > x.from && mk.at <= x.to)) || (mk.kind === 'start' ? textRuns[0] : textRuns[textRuns.length - 1]);
    mk.run = r;
    if (!r.simple) mk.at = mk.kind === 'start' ? r.from : r.to;
  }
  const startTag = (id) => `<w:commentRangeStart w:id="${id}"/>`;
  const endTag = (id) => `<w:commentRangeEnd w:id="${id}"/><w:r><w:commentReference w:id="${id}"/></w:r>`;
  let out = '', pos = 0;
  for (const r of textRuns) {
    const mine = marks.filter((mk) => mk.run === r).sort((a, b) => a.at - b.at || (a.kind === 'end' ? -1 : 1));
    out += inner.slice(pos, r.start);
    if (!mine.length) { out += r.xml; pos = r.end; continue; }
    if (!r.simple) {
      out += mine.filter((k) => k.kind === 'start').map((k) => startTag(k.id)).join('') + r.xml + mine.filter((k) => k.kind === 'end').map((k) => endTag(k.id)).join('');
    } else {
      let cur = r.from;
      for (const k of mine) {
        if (k.at > cur) { out += runPart(r, cur - r.from, k.at - r.from); cur = k.at; }
        out += k.kind === 'start' ? startTag(k.id) : endTag(k.id);
      }
      if (cur < r.to) out += runPart(r, cur - r.from, r.to - r.from);
    }
    pos = r.end;
  }
  return out + inner.slice(pos);
}

function commentXml(id, f, date) {
  const fr = f.guide === 'Code';
  const sug = f.suggestion != null ? (fr ? ` Suggestion: «${f.suggestion}».` : ` Suggestion: ‘${f.suggestion}’.`) : '';
  const body = fr ? `[Code de rédaction ${f.point === 'A3' || f.point === 'A4' || f.point === 'C' ? 'annexe ' + f.point : f.point}] ${f.message}${sug}` : `[ESG ${f.point}] ${f.message}${sug}`;
  return `<w:comment w:id="${id}" w:author="EU Style Check" w:date="${date}" w:initials="ESC"><w:p><w:r><w:t xml:space="preserve">${encode(body)}</w:t></w:r></w:p></w:comment>`;
}

/**
 * Check a .docx and return a copy with one Word comment per finding.
 * opts.maxComments: add comments for the first N findings only (free tier); every finding is still returned,
 * with `commented: false` on those past the limit.
 * @returns {{bytes: Uint8Array, findings: object[], paragraphs: number, commented: number, skipped: number}}
 */
export function annotateDocx(bytes, opts = {}) {
  const { files, xml, paragraphs } = readDocx(bytes);
  const date = (opts.date || new Date().toISOString()).replace(/\.\d+Z$/, 'Z');
  let existing = files['word/comments.xml'] ? strFromU8(files['word/comments.xml']) : null;
  let nextId = 0;
  for (const src of [xml, existing || '']) for (const m of src.matchAll(/w:id="(\d+)"/g)) nextId = Math.max(nextId, +m[1] + 1);
  const max = opts.maxComments == null ? Infinity : Math.max(0, opts.maxComments);
  const all = [], comments = [];
  let out = '', pos = 0;
  // A document that is mostly not English (e.g. a source text): check only paragraphs that are clearly English.
  // In French mode (opts.lang 'fr') the same logic keeps to paragraphs that are clearly French.
  const guard = opts.lang === 'fr' ? looksFrench : looksEnglish;
  const docEnglish = opts.englishOnly === false || guard(paragraphs.map((p) => p.text).join(' '));
  paragraphs.forEach((p, pi) => {
    if (!p.text.trim()) return;
    if (!docEnglish && ((p.text.match(/\p{L}+/gu) || []).length < 8 || !guard(p.text))) return;
    const found = check(p.text, { mode: opts.mode, lang: opts.lang, disable: opts.disable, minSeverity: opts.minSeverity });
    if (!found.length) return;
    const marks = [];
    for (const f of found) {
      if (comments.length >= max) { all.push({ ...f, paragraph: pi + 1, commented: false }); continue; }
      const id = nextId++;
      marks.push({ at: f.start, kind: 'start', id }, { at: f.end, kind: 'end', id });
      comments.push(commentXml(id, f, date));
      all.push({ ...f, paragraph: pi + 1, commented: true });
    }
    if (!marks.length) return;
    const inner = xml.slice(p.innerStart, p.innerEnd);
    out += xml.slice(pos, p.innerStart) + markParagraph(inner, p.runs, marks);
    pos = p.innerEnd;
  });
  out += xml.slice(pos);
  files['word/document.xml'] = strToU8(out);
  if (comments.length) {
    if (existing) files['word/comments.xml'] = strToU8(existing.replace(/<\/w:comments>\s*$/, comments.join('') + '</w:comments>'));
    else {
      files['word/comments.xml'] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:comments xmlns:w="${W_NS}">${comments.join('')}</w:comments>`);
      let ct = strFromU8(files['[Content_Types].xml']);
      if (!ct.includes('/word/comments.xml')) ct = ct.replace('</Types>', `<Override PartName="/word/comments.xml" ContentType="${COMMENTS_CT}"/></Types>`);
      files['[Content_Types].xml'] = strToU8(ct);
      const relPath = 'word/_rels/document.xml.rels';
      let rels = files[relPath] ? strFromU8(files[relPath]) : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
      if (!rels.includes(COMMENTS_REL)) {
        let rid = 'rIdEsc1';
        while (rels.includes(`Id="${rid}"`)) rid += 'x';
        rels = rels.replace('</Relationships>', `<Relationship Id="${rid}" Type="${COMMENTS_REL}" Target="comments.xml"/></Relationships>`);
      }
      files[relPath] = strToU8(rels);
    }
  }
  return { bytes: zipSync(files, { level: 6 }), findings: all, paragraphs: paragraphs.length,
    commented: comments.length, skipped: all.length - comments.length };
}
