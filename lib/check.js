// Core checker: text in, findings out. Pure ES module, no dependencies: runs in Node and in the browser.
import { RULES, ANNEX1_RE } from './rules.js';
import { RULES_FR } from './rules_fr.js';

export const MODES = ['standard', 'legal', 'web'];
export const LANGS = ['en', 'fr'];
export const SEVERITIES = ['error', 'warning', 'info'];

const MASK_ALL = [/\bhttps?:\/\/[^\s<>)]+|\bwww\.[^\s<>)]+/g, /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, /\bECLI:[A-Z]{2}:[A-Z]+:\d{4}:\d+\b/g];

function ranges(text, re) {
  const out = [];
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(text))) { out.push([m.index, m.index + m[0].length]); if (!m[0].length) re.lastIndex++; }
  return out;
}
const overlaps = (rs, s, e) => rs.some(([a, b]) => s < b && e > a);

const EN_STOP = new Set('the of and to in a is that for on with as by are be this it from or at an which not was were has have will shall should may can its their these those such been also into than other more under between'.split(' '));
const FOREIGN_STOP = new Set('de la le les des du et est une un der die das und ist nicht mit von zu den el los las y en que por para con il di che per della dei het een van zijn niet op voor och att det som för av på og er ikke til af ja je na se ze że nie jest się do od за на не и в с по что как para com uma não dos das ao às'.split(' '));
/** Rough language guard: false only for paragraphs that are clearly not English (8+ words). */
export function looksEnglish(par) {
  const words = par.toLowerCase().match(/\p{L}+/gu) || [];
  if (words.length < 8) return true;
  if (/[Ѐ-ӿͰ-Ͽ]/.test(par) && (par.match(/[Ѐ-ӿͰ-Ͽ]/g) || []).length > par.length / 4) return false;
  let en = 0, fo = 0;
  for (const w of words) { if (EN_STOP.has(w)) en++; else if (FOREIGN_STOP.has(w)) fo++; }
  return !(fo > en && en / words.length < 0.12);
}

const FR_STOP = new Set('le la les des du de et est une un dans pour par sur au aux qui que ne pas ce cette ces son sa ses leur leurs il elle ils sont été être avec ou se lui même entre doit peut selon dont ainsi après avant'.split(' '));
const NOT_FR_STOP = new Set('the of and to in is that for on with as by are be this it from or at an which not was were has have will shall der die das und ist nicht mit von zu den el los las y que por para con il di che per della dei het een van zijn niet op voor'.split(' '));
/** Rough language guard for the French mode: false only for paragraphs that are clearly not French (8+ words). */
export function looksFrench(par) {
  const words = par.toLowerCase().match(/\p{L}+/gu) || [];
  if (words.length < 8) return true;
  if (/[Ѐ-ӿͰ-Ͽ]/.test(par) && (par.match(/[Ѐ-ӿͰ-Ͽ]/g) || []).length > par.length / 4) return false;
  let fr = 0, fo = 0;
  for (const w of words) { if (FR_STOP.has(w)) fr++; else if (NOT_FR_STOP.has(w)) fo++; }
  return !(fo > fr && fr / words.length < 0.12);
}

/**
 * Check text against the EU English style rules.
 * @param {string} text
 * opts.lang: 'en' (default: DGT English Style Guide) or 'fr' (Code de rédaction interinstitutionnel, partie française);
 * French findings also carry guide: 'Code' and url (the Code's page for the point).
 * @param {{mode?: 'standard'|'legal'|'web', lang?: 'en'|'fr', disable?: string[], minSeverity?: 'error'|'warning'|'info'}} opts
 * @returns {{rule:string, point:string, severity:string, start:number, end:number, text:string, suggestion:string|null, message:string, line:number, col:number}[]}
 */
export function check(text, opts = {}) {
  const mode = opts.mode || 'standard';
  if (!MODES.includes(mode)) throw new Error(`unknown mode ${mode}`);
  const lang = opts.lang || 'en';
  if (!LANGS.includes(lang)) throw new Error(`unknown language ${lang}`);
  const fr = lang === 'fr';
  const guard = fr ? looksFrench : looksEnglish;
  const disable = new Set(opts.disable || []);
  const minRank = SEVERITIES.indexOf(opts.minSeverity || 'info');
  const maskAll = MASK_ALL.flatMap((re) => ranges(text, re));
  if (opts.englishOnly !== false) {
    let p0 = 0;
    for (const par of text.split('\n')) { if (!guard(par)) maskAll.push([p0, p0 + par.length]); p0 += par.length + 1; }
  }
  const maskOrg = fr ? [] : ranges(text, ANNEX1_RE);
  const ctx = { text, mode, lineBreaks: opts.lineBreaks !== false };
  const found = [];
  for (const rule of fr ? RULES_FR : RULES) {
    if (disable.has(rule.id) || !rule.modes.includes(mode)) continue;
    const add = (start, end, suggestion, message, point, severity) => {
      if (end <= start || overlaps(maskAll, start, end)) return;
      if (rule.id.startsWith('spelling-') && overlaps(maskOrg, start, end)) return;
      const sev = severity || rule.severity;
      if (SEVERITIES.indexOf(sev) > minRank) return;
      const original = text.slice(start, end);
      if (suggestion != null && suggestion === original) return;
      const f = { rule: rule.id, point: point || rule.point, severity: sev, start, end, text: original,
        suggestion: suggestion ?? null, message: message || rule.message };
      if (fr) { f.guide = 'Code'; f.url = rule.url; }
      found.push(f);
    };
    if (rule.run) {
      for (const f of rule.run(text, ctx)) add(f.start, f.end, f.suggestion, f.message, f.point, f.severity);
      continue;
    }
    const re = new RegExp(rule.re.source, rule.re.flags.includes('g') ? rule.re.flags : rule.re.flags + 'g');
    let m;
    while ((m = re.exec(text))) {
      if (!m[0].length) { re.lastIndex++; continue; }
      if (rule.skip && rule.skip(m, ctx)) continue;
      add(m.index, m.index + m[0].length, rule.fix ? rule.fix(m, ctx) : null, null,
        rule.pointFor ? rule.pointFor(m) : null, rule.severityFor ? rule.severityFor(m) : null);
    }
  }
  found.sort((a, b) => a.start - b.start || SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
  // line/col (1-based)
  let line = 1, col = 1, i = 0;
  for (const f of found) {
    for (; i < f.start; i++) { if (text[i] === '\n') { line++; col = 1; } else col++; }
    f.line = line; f.col = col;
  }
  return found;
}

export function summary(findings) {
  const s = { error: 0, warning: 0, info: 0, total: findings.length, byRule: {} };
  for (const f of findings) { s[f.severity]++; s.byRule[f.rule] = (s.byRule[f.rule] || 0) + 1; }
  return s;
}

/** Apply all suggestions that are plain replacements (non-overlapping, left to right). */
export function applyFixes(text, findings, { severities = ['error', 'warning'] } = {}) {
  let out = '', pos = 0;
  for (const f of [...findings].sort((a, b) => a.start - b.start)) {
    if (f.start < pos || f.suggestion == null || !severities.includes(f.severity)) continue;
    if (/^(alphabetical:|human-made, )/.test(f.suggestion) || / \(or: /.test(f.suggestion)) continue;
    out += text.slice(pos, f.start) + f.suggestion;
    pos = f.end;
  }
  return out + text.slice(pos);
}

const show = (s) => s.replace(/ /g, '⍽');
const guideOf = (f) => f.guide || 'ESG';
export function formatText(findings, { file = '' } = {}) {
  const lines = findings.map((f) => `${file ? file + ':' : ''}${f.line}:${f.col} ${f.severity.padEnd(7)} [${guideOf(f)} ${f.point}] ${f.message}\n    found ‘${show(f.text)}’${f.suggestion != null ? ` → ‘${show(f.suggestion)}’` : ''}  (${f.rule})`);
  const s = summary(findings);
  lines.push(`${s.total} finding(s): ${s.error} error, ${s.warning} warning, ${s.info} info. ⍽ = hard space.`);
  return lines.join('\n');
}

export function formatMarkdown(findings) {
  const rows = findings.map((f) => `| ${f.line}:${f.col} | ${f.severity} | ${f.point} | ${show(f.text).replace(/\|/g, '\\|')} | ${f.suggestion != null ? show(f.suggestion).replace(/\|/g, '\\|') : '—'} | ${f.message.replace(/\|/g, '\\|')} |`);
  return [`| Where | Level | ${findings.some((f) => f.guide === 'Code') ? 'Code point' : 'ESG point'} | Found | Suggestion | Why |`, '|---|---|---|---|---|---|', ...rows].join('\n');
}
