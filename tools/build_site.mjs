#!/usr/bin/env node
// Builds the static site for GitHub Pages into dist/ (or the folder given as first argument):
// the checker page, one SEO page per rule family (examples run through the real engine), a rules index, sitemap.
//   node tools/build_site.mjs [outDir] [--base https://arvtekearn.github.io/eu-style-check/]
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, applyFixes } from '../lib/check.js';
import { RULES, NBSP } from '../lib/rules.js';
import { FAMILIES } from './site/families.mjs';
import { FAMILIES_FR } from './site/families_fr.mjs';
import { RULES_FR } from '../lib/rules_fr.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const bi = args.indexOf('--base');
export const BASE = bi >= 0 ? args.splice(bi, 2)[1] : 'https://arvtekearn.github.io/eu-style-check/';
const out = args[0] || join(root, 'dist');
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const show = (s) => esc(s).replace(/ /g, '<span class="nb" title="hard (non-breaking) space">⍽</span>');
const byId = Object.fromEntries([...RULES, ...RULES_FR].map((r) => [r.id, r]));
const ALL_SEV = { severities: ['error', 'warning', 'info'] };

/** The before/after pairs of a family, computed by the engine. Exported for the tests. */
export function examplesOf(fam, lang = 'en') {
  return fam.examples.map((e) => {
    const mode = e.mode || 'standard';
    const found = check(e.before, { mode, lang, minSeverity: 'info' });
    const after = e.after ?? applyFixes(e.before, found, ALL_SEV);
    return { ...e, mode, found, after };
  });
}

function marked(text, found) {
  let html = '', pos = 0;
  for (const f of found) {
    if (f.start < pos) continue;
    html += show(text.slice(pos, f.start)) + `<mark title="${esc(f.message)}">${show(f.text)}</mark>`;
    pos = f.end;
  }
  return html + show(text.slice(pos));
}

const CSS = `:root{--ink:#1b1f24;--muted:#5b6470;--line:#d9dde3;--bg:#f7f8fa;--accent:#003399}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink)}
header,main,footer{max-width:860px;margin:0 auto;padding:0 20px}header{padding-top:22px}header a{color:var(--accent);text-decoration:none;font-weight:600}
h1{font-size:1.6rem;line-height:1.25}h2{font-size:1.2rem;margin-top:1.8em}.ex{border:1px solid var(--line);border-radius:8px;margin:14px 0;overflow:hidden}
.ex div{padding:8px 12px}.ex .b{background:#fff4f2}.ex .a{background:#f2fbf4}.ex .lab{font-size:.75rem;font-weight:700;text-transform:uppercase;color:var(--muted);margin-right:8px}
.ex .try{font-size:.85rem;background:var(--bg)}mark{background:#ffd9d6;border-bottom:2px solid #b3261e;padding:0 1px}.nb{color:#9aa3ad}
table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
.cta{display:inline-block;background:var(--accent);color:#fff;padding:9px 16px;border-radius:8px;text-decoration:none;font-weight:600;margin:8px 0}
nav.rules a{margin-right:12px;white-space:nowrap}footer{margin:40px auto 30px;color:var(--muted);font-size:.85rem;border-top:1px solid var(--line);padding-top:14px}code{background:var(--bg);padding:0 4px;border-radius:4px}`;

const FOOT = `Rules based on the <em>English Style Guide: a handbook for authors and translators in the European Commission</em> (DG Translation, 8th edition, last updated 12 August 2026) and its Country Compendium, © European Union, reused with acknowledgement. Not affiliated with or endorsed by the European Commission.
 · <a href="https://commission.europa.eu/resources/translation-and-drafting-resources/guidelines-translation/guidelines-translating-english_en">The guide</a>`;

const nav = (prefix) => `<nav class="rules"><strong>Rules:</strong> ${FAMILIES.map((f) => `<a href="${prefix}rules/${f.slug}/">${esc(f.h1.replace(/ in EU English.*|:.*/, ''))}</a>`).join(' ')} <a href="${prefix}rules/">All rules</a></nav>`;

function page({ title, description, path, body, prefix, lang = 'en', alt = '', foot = `${nav(prefix)}<p>${FOOT}</p>` }) {
  const url = BASE + path;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">${alt}
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<style>${CSS}</style>
</head>
<body>
<header><a href="${prefix}">EU Style Check${lang === 'fr' ? ' · français' : ''}</a></header>
<main>
${body}
</main>
<footer>${foot}</footer>
</body>
</html>
`;
}

function familyPage(fam) {
  const prefix = '../../';
  const ex = examplesOf(fam).map((e) => `<div class="ex">
<div class="b"><span class="lab">Before</span>${marked(e.before, e.found.filter((f) => fam.rules.includes(f.rule)))}</div>
<div class="a"><span class="lab">After</span>${show(e.after)}</div>
<div class="try">${e.found.filter((f) => fam.rules.includes(f.rule)).map((f) => `ESG ${esc(f.point)}: ${esc(f.message)}`).filter((v, i, a) => a.indexOf(v) === i).join('<br>')}<br><a href="${prefix}#mode=${e.mode}&text=${encodeURIComponent(e.before)}">Try this example in the checker →</a></div>
</div>`).join('\n');
  const rows = fam.rules.map((id) => byId[id]).map((r) => `<tr><td>${esc(r.message)}</td><td>${esc(r.point)}</td><td>${esc(r.modes.join(', '))}</td></tr>`).join('');
  const body = `<h1>${esc(fam.h1)}</h1>
${fam.intro.map((p) => `<p>${p}</p>`).join('\n')}
<p><a class="cta" href="${prefix}">Check your text or Word file free →</a><br><span style="color:var(--muted);font-size:.9rem">Runs in your browser: nothing is uploaded. ⍽ marks a hard (non-breaking) space.</span></p>
<h2>Before and after</h2>
<p style="color:var(--muted);font-size:.9rem">Each ‘after’ is what EU Style Check suggests for the ‘before’ text.</p>
${ex}
<h2>What the checker looks for</h2>
<table><tr><th>Rule</th><th>ESG point</th><th>Applies to</th></tr>${rows}</table>
<p style="color:var(--muted);font-size:.9rem">‘standard’: Commission documents, reports, studies · ‘legal’: legal acts and the Official Journal · ‘web’: web pages, press releases, graphics.</p>`;
  return page({ title: fam.title, description: fam.description, path: `rules/${fam.slug}/`, body, prefix });
}

function rulesIndex() {
  const prefix = '../';
  const body = `<h1>EU English Style Guide rules: the checklist</h1>
<p>The ${RULES.length} rules EU Style Check applies, grouped as in the European Commission’s <em>English Style Guide</em>. Each one cites the guide’s point; open a group for real before/after examples.</p>
<p><a class="cta" href="${prefix}">Check your text or Word file free →</a></p>
${FAMILIES.map((f) => `<h2><a href="${f.slug}/">${esc(f.h1)}</a></h2>
<table>${f.rules.map((id) => byId[id]).map((r) => `<tr><td>${esc(r.message)}</td><td style="white-space:nowrap">ESG ${esc(r.point)}</td></tr>`).join('')}</table>`).join('\n')}`;
  return page({ title: 'EU English Style Guide rules checklist: dates, numbers, spelling, quotation marks', description: `Checklist of ${RULES.length} rules from the European Commission’s English Style Guide: dates, numbers, currencies, -ise spelling, Member States order, quotation marks, abbreviations.`, path: 'rules/', body, prefix });
}

// ---------- French pages: fr/ (the checker), fr/regles/ (checklist), fr/regles/<slug>/ ----------
const FOOT_FR = `Règles fondées sur le <em>Code de rédaction interinstitutionnel</em> (Office des publications de l’Union européenne, version mise à jour le 4.12.2026), © Union européenne, reproduction autorisée moyennant mention de la source. Ni affilié à l’Union européenne ni approuvé par elle.
 · <a href="https://style-guide.europa.eu/fr">Le Code de rédaction</a>`;
const navFr = (prefix) => `<nav class="rules"><strong>Règles:</strong> ${FAMILIES_FR.map((f) => `<a href="${prefix}regles/${f.slug}/">${esc(f.h1.replace(/ selon le Code de rédaction| dans les textes de l’UE/, ''))}</a>`).join(' ')} <a href="${prefix}regles/">Toutes les règles</a></nav>`;
const codeRef = (r) => `<a href="${esc(r.url)}">${r.point === 'A3' || r.point === 'A4' || r.point === 'C' ? 'annexe ' + r.point : esc(r.point)}</a>`;

function familyPageFr(fam) {
  const prefix = '../../';
  const ex = examplesOf(fam, 'fr').map((e) => `<div class="ex">
<div class="b"><span class="lab">Avant</span>${marked(e.before, e.found.filter((f) => fam.rules.includes(f.rule)))}</div>
<div class="a"><span class="lab">Après</span>${show(e.after)}</div>
<div class="try">${e.found.filter((f) => fam.rules.includes(f.rule)).map((f) => `Code ${esc(f.point)}: ${esc(f.message)}`).filter((v, i, a) => a.indexOf(v) === i).join('<br>')}<br><a href="${prefix}#mode=${e.mode}&text=${encodeURIComponent(e.before)}">Essayer cet exemple dans le vérificateur →</a></div>
</div>`).join('\n');
  const rows = fam.rules.map((id) => byId[id]).map((r) => `<tr><td>${esc(r.message)}</td><td>${codeRef(r)}</td><td>${esc(r.modes.map((m) => MODE_FR[m]).join(', '))}</td></tr>`).join('');
  const body = `<h1>${esc(fam.h1)}</h1>
${fam.intro.map((p) => `<p>${p}</p>`).join('\n')}
<p><a class="cta" href="${prefix}">Vérifier votre texte ou votre fichier Word gratuitement →</a><br><span style="color:var(--muted);font-size:.9rem">Tout se passe dans votre navigateur: rien n’est envoyé. ⍽ marque une espace insécable.</span></p>
<h2>Avant et après</h2>
<p style="color:var(--muted);font-size:.9rem">Chaque «après» est ce que propose EU Style Check pour le texte «avant».</p>
${ex}
<h2>Ce que le vérificateur contrôle</h2>
<table><tr><th>Règle</th><th>Point du Code</th><th>S’applique à</th></tr>${rows}</table>
<p style="color:var(--muted);font-size:.9rem">«documents»: rapports, études, communications · «actes»: actes juridiques et Journal officiel · «web»: pages web, communiqués de presse, graphiques.</p>`;
  return page({ title: fam.title, description: fam.description, path: `fr/regles/${fam.slug}/`, body, prefix, lang: 'fr', foot: `${navFr(prefix)}<p>${FOOT_FR}</p>` });
}
const MODE_FR = { standard: 'documents', legal: 'actes', web: 'web' };

function rulesIndexFr() {
  const prefix = '../';
  const body = `<h1>Code de rédaction interinstitutionnel: la liste de contrôle</h1>
<p>Les ${RULES_FR.length} règles qu’applique EU Style Check aux textes français, regroupées par thème; chacune renvoie au point du <em>Code de rédaction interinstitutionnel</em>. Ouvrez un groupe pour des exemples avant/après.</p>
<p><a class="cta" href="${prefix}">Vérifier votre texte ou votre fichier Word gratuitement →</a></p>
${FAMILIES_FR.map((f) => `<h2><a href="${f.slug}/">${esc(f.h1)}</a></h2>
<table>${f.rules.map((id) => byId[id]).map((r) => `<tr><td>${esc(r.message)}</td><td style="white-space:nowrap">Code ${codeRef(r)}</td></tr>`).join('')}</table>`).join('\n')}`;
  return page({ title: 'Code de rédaction de l’UE: liste de contrôle (espaces, nombres, euros, majuscules, sigles)', description: `Liste de ${RULES_FR.length} règles du Code de rédaction interinstitutionnel de l’UE: espaces et ponctuation, nombres et dates, montants en euros, ordre protocolaire, majuscules, sigles, anglicismes.`, path: 'fr/regles/', body, prefix, lang: 'fr', foot: `${navFr(prefix)}<p>${FOOT_FR}</p>` });
}

function indexPageFr() {
  let html = readFileSync(join(root, 'web/fr/index.html'), 'utf8');
  const url = BASE + 'fr/';
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'EU Style Check (français)', url, inLanguage: 'fr', applicationCategory: 'BusinessApplication', operatingSystem: 'Any (browser)',
    description: 'Vérifie les textes français et les documents Word selon le Code de rédaction interinstitutionnel de l’Union européenne.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } };
  html = html.replace('<link rel="alternate" hreflang="en" href="../">', `<link rel="canonical" href="${url}">\n<link rel="alternate" hreflang="en" href="${BASE}">\n<link rel="alternate" hreflang="fr" href="${url}">\n<meta property="og:type" content="website"><meta property="og:title" content="EU Style Check (français)"><meta property="og:url" content="${url}">\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  html = html.replace('<footer>', `<footer>\n  ${navFr('')}<br>`);
  if (!html.includes('rel="canonical"') || !html.includes('nav class="rules"')) throw new Error('fr/index.html markers not found');
  return html;
}

function indexPage() {
  let html = readFileSync(join(root, 'web/index.html'), 'utf8');
  const url = BASE;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'EU Style Check', url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any (browser)',
    description: 'Checks English text and Word documents against the European Commission’s English Style Guide.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } };
  html = html.replace('</title>', `</title>\n<link rel="canonical" href="${url}">\n<link rel="alternate" hreflang="en" href="${url}">\n<link rel="alternate" hreflang="fr" href="${url}fr/">\n<meta property="og:type" content="website"><meta property="og:title" content="EU Style Check"><meta property="og:url" content="${url}">\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  html = html.replace('<footer>', `<footer>\n  ${nav('')}<br>`);
  if (!html.includes('rel="canonical"') || !html.includes('nav class="rules"')) throw new Error('index.html markers not found');
  return html;
}

export function build(dir = out) {
  rmSync(dir, { recursive: true, force: true });
  const w = (p, s) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), s); };
  const cp = (from, to) => { mkdirSync(dirname(join(dir, to)), { recursive: true }); copyFileSync(join(root, from), join(dir, to)); };
  w('index.html', indexPage());
  w('app.js', readFileSync(join(root, 'web/app.js'), 'utf8').replaceAll("'../lib/", "'./lib/"));
  cp('web/config.js', 'config.js');
  for (const f of ['check.js', 'rules.js', 'rules_fr.js', 'docx.js', 'licence.js', 'vendor/fflate.js', 'vendor/fflate.LICENSE']) cp(`lib/${f}`, `lib/${f}`);
  const paths = [''];
  w('rules/index.html', rulesIndex()); paths.push('rules/');
  for (const fam of FAMILIES) { w(`rules/${fam.slug}/index.html`, familyPage(fam)); paths.push(`rules/${fam.slug}/`); }
  w('fr/index.html', indexPageFr()); paths.push('fr/');
  w('fr/regles/index.html', rulesIndexFr()); paths.push('fr/regles/');
  for (const fam of FAMILIES_FR) { w(`fr/regles/${fam.slug}/index.html`, familyPageFr(fam)); paths.push(`fr/regles/${fam.slug}/`); }
  w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  w('.nojekyll', '');
  return { dir, pages: paths.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = build();
  console.log(`site built in ${r.dir}: ${r.pages} pages + sitemap.xml (base ${BASE})`);
}
