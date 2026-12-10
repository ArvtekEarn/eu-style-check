#!/usr/bin/env node
// EU Style Check — command line.
//   node cli.mjs check <file.txt|file.md|file.docx|-> [--mode standard|legal|web] [--json|--md] [--min info|warning|error] [--fix]
//   node cli.mjs annotate <in.docx> <out.docx> [--mode ...] [--min ...]
//   node cli.mjs rules [--md]
// --lang fr: Code de rédaction interinstitutionnel (French) instead of the English Style Guide.
import { readFileSync, writeFileSync } from 'node:fs';
import { check, formatText, formatMarkdown, summary, applyFixes } from './lib/check.js';
import { docxText, annotateDocx } from './lib/docx.js';
import { RULES } from './lib/rules.js';
import { RULES_FR } from './lib/rules_fr.js';

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const bool = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const mode = flag('--mode', 'standard');
const lang = flag('--lang', 'en');
const minSeverity = flag('--min', 'info');
const disable = (flag('--disable', '') || '').split(',').filter(Boolean);
const asJson = bool('--json'), asMd = bool('--md'), doFix = bool('--fix');
const [cmd, a, b] = args;

function readInput(path) {
  if (!path || path === '-') return { text: readFileSync(0, 'utf8'), lineBreaks: false };
  if (/\.docx$/i.test(path)) return { text: docxText(readFileSync(path)), lineBreaks: true };
  return { text: readFileSync(path, 'utf8'), lineBreaks: false };
}

if (cmd === 'check') {
  const { text, lineBreaks } = readInput(a);
  const found = check(text, { mode, lang, minSeverity, disable, lineBreaks });
  if (doFix) process.stdout.write(applyFixes(text, found));
  else if (asJson) console.log(JSON.stringify({ mode, lang, summary: summary(found), findings: found }, null, 2));
  else if (asMd) console.log(formatMarkdown(found));
  else console.log(formatText(found, { file: a && a !== '-' ? a : '' }));
  process.exitCode = found.some((f) => f.severity === 'error') ? 1 : 0;
} else if (cmd === 'annotate') {
  if (!a || !b) { console.error('usage: annotate <in.docx> <out.docx>'); process.exit(2); }
  const res = annotateDocx(readFileSync(a), { mode, lang, minSeverity, disable });
  writeFileSync(b, res.bytes);
  const s = summary(res.findings);
  console.log(`${b}: ${s.total} comment(s) on ${res.paragraphs} paragraph(s): ${s.error} error, ${s.warning} warning, ${s.info} info.`);
} else if (cmd === 'rules') {
  const rows = (lang === 'fr' ? RULES_FR : RULES).map((r) => `| ${r.id} | ${r.point} | ${r.severity} | ${r.modes.join(', ')} | ${(r.message || '').replace(/\|/g, '\\|')} |`);
  console.log([`| Rule | ${lang === 'fr' ? 'Code point' : 'ESG point'} | Level | Modes | What it checks |`, '|---|---|---|---|---|', ...rows].join('\n'));
} else {
  console.log('usage:\n  eu-style-check check <file|-> [--mode standard|legal|web] [--lang en|fr] [--json|--md|--fix] [--min warning]\n  eu-style-check annotate <in.docx> <out.docx> [--mode ...]\n  eu-style-check rules');
  process.exitCode = cmd ? 2 : 0;
}
