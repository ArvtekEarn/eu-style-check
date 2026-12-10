import { check, summary, applyFixes } from '../lib/check.js';
import { annotateDocx } from '../lib/docx.js';
import { proAvailable, activate, checkSaved, deactivate, commentLimit } from '../lib/licence.js';
import config from './config.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const show = (s) => esc(s).replace(/ /g, '<span title="hard space">⍽</span>');
// The French page (fr/index.html, <html lang="fr">) runs the Code de rédaction rules with French strings.
const LANG = document.documentElement.lang === 'fr' ? 'fr' : 'en';
const T = LANG === 'fr' ? {
  soon: (lim) => `<strong>Gratuit:</strong> vérification de texte illimitée; un fichier Word reçoit des commentaires sur ses ${lim} premières remarques (toutes sont listées sur la page). <strong>Pro</strong> (chaque remarque commentée, plus le module Claude): bientôt disponible.`,
  active: (email, offline) => `<strong>Pro est actif</strong>${email ? ' pour ' + esc(email) : ''}${offline ? ' (hors ligne, vérifié récemment)' : ''}: chaque remarque reçoit un commentaire Word. <button id="proRemove" type="button">Retirer de ce navigateur</button>`,
  free: (lim, url, price) => `<strong>Gratuit:</strong> un fichier Word reçoit des commentaires sur ses ${lim} premières remarques. <a id="proBuy" href="${url}" target="_blank" rel="noopener">Passer à Pro (${price})</a> pour toutes les remarques.`,
  keyPh: 'Clé de licence Pro', unlock: 'Activer', checking: 'Vérification…',
  summary: (s) => `${s.total} remarque(s): ${s.error} erreur(s), ${s.warning} avertissement(s), ${s.info} conseil(s).`,
  guide: 'Code', where: (f) => (f.paragraph ? 'paragraphe ' + f.paragraph : 'ligne ' + f.line),
  unreadable: (n, e) => `Impossible de lire ${n}: ${e}`,
  suffix: ' (commentaires Code de rédaction).docx', download: 'Télécharger',
  limit: (c, n, avail) => `Version gratuite: le fichier Word a des commentaires sur les ${c} premières des ${n} remarques; les ${n} sont listées ci-dessous. ` + (avail ? 'Pro commente chaque remarque.' : 'Pro (chaque remarque commentée) arrive bientôt.'),
} : {
  soon: (lim) => `<strong>Free:</strong> text checks are unlimited; a Word file gets comments on its first ${lim} findings (all are listed on the page). <strong>Pro</strong> (every finding commented, plus the Claude skill): coming soon.`,
  active: (email, offline) => `<strong>Pro is active</strong>${email ? ' for ' + esc(email) : ''}${offline ? ' (offline, checked recently)' : ''}: every finding gets a Word comment. <button id="proRemove" type="button">Remove from this browser</button>`,
  free: (lim, url, price) => `<strong>Free:</strong> a Word file gets comments on its first ${lim} findings. <a id="proBuy" href="${url}" target="_blank" rel="noopener">Get Pro (${price})</a> for every finding.`,
  keyPh: 'Pro licence key', unlock: 'Unlock', checking: 'Checking…',
  summary: (s) => `${s.total} finding(s): ${s.error} error, ${s.warning} warning, ${s.info} tip(s).`,
  guide: 'ESG', where: (f) => (f.paragraph ? 'paragraph ' + f.paragraph : 'line ' + f.line),
  unreadable: (n, e) => `Could not read ${n}: ${e}`,
  suffix: ' (EU style comments).docx', download: 'Download',
  limit: (c, n, avail) => `Free version: the Word file has comments on the first ${c} of ${n} findings; all ${n} are listed below. ` + (avail ? 'Pro comments every finding.' : 'Pro (every finding commented) is coming soon.'),
};
let last = { text: '', found: [] };
let pro = false;
const store = (() => { try { return window.localStorage; } catch { return null; } })();

function renderPro(state = {}) {
  const box = $('pro');
  const lim = config.freeCommentLimit;
  if (!proAvailable(config)) {
    box.dataset.state = 'soon';
    box.innerHTML = T.soon(lim);
    return;
  }
  if (pro) {
    box.dataset.state = 'pro';
    box.innerHTML = T.active(state.licence && state.licence.email, state.offline);
    $('proRemove').onclick = async () => { await deactivate({ storage: store }); pro = false; renderPro(); };
    return;
  }
  box.dataset.state = 'free';
  box.innerHTML = `${T.free(lim, esc(config.lemonSqueezy.checkoutUrl), esc(config.price))}
    <span class="row"><input id="proKey" placeholder="${T.keyPh}" autocomplete="off" size="40"> <button id="proUnlock" type="button">${T.unlock}</button></span>
    <span id="proMsg" class="muted">${state.error ? esc(state.error) : ''}</span>`;
  $('proUnlock').onclick = async () => {
    $('proMsg').textContent = T.checking;
    const r = await activate($('proKey').value, { config, storage: store });
    if (r.ok) { pro = true; renderPro(r); } else $('proMsg').textContent = r.error;
  };
}

function opts() {
  return { mode: $('mode').value, lang: LANG, minSeverity: $('showInfo').checked ? 'info' : 'warning' };
}

function render(text, found, label) {
  const s = summary(found);
  $('summary').textContent = `${label}${T.summary(s)}`;
  let html = '', pos = 0;
  for (const f of found) {
    if (f.start < pos) continue;
    html += show(text.slice(pos, f.start)) + `<mark class="${f.severity}" title="${esc(f.message)}">${show(f.text)}</mark>`;
    pos = f.end;
  }
  $('preview').innerHTML = html + show(text.slice(pos));
  $('preview').hidden = !text;
  $('findings').innerHTML = found.map((f) => `<li><span class="sev ${f.severity}">${f.severity}</span>‘${show(f.text)}’${f.suggestion != null ? ` → <strong>‘${show(f.suggestion)}’</strong>` : ''}<br>${esc(f.message)} <span class="pt">${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${T.guide} ${esc(f.point)}</a>` : `${T.guide} ${esc(f.point)}`} · ${T.where(f)}</span></li>`).join('');
}

function runText() {
  const text = $('input').value;
  const found = check(text, opts());
  last = { text, found };
  render(text, found, '');
}

async function runDocx(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let res;
  try { res = annotateDocx(bytes, { ...opts(), maxComments: commentLimit(config, pro) }); } catch (e) { $('summary').textContent = T.unreadable(file.name, e.message); return; }
  render('', res.findings, `${file.name}: `);
  const name = file.name.replace(/\.docx$/i, '') + T.suffix;
  const url = URL.createObjectURL(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.id = 'download'; a.textContent = `${T.download} ${name}`;
  $('summary').append(' ', a);
  if (res.skipped) {
    const note = document.createElement('div');
    note.id = 'limitNote'; note.className = 'limit';
    note.textContent = T.limit(res.commented, res.findings.length, proAvailable(config));
    $('summary').append(note);
  }
}

// Links from the rule pages prefill the text: #mode=legal&text=...
const hash = new URLSearchParams(location.hash.slice(1));
if (hash.get('text')) $('input').value = hash.get('text');
if (['standard', 'legal', 'web'].includes(hash.get('mode'))) $('mode').value = hash.get('mode');
renderPro();
if (proAvailable(config)) checkSaved({ config, storage: store }).then((r) => { pro = r.pro; renderPro(r); });

$('run').addEventListener('click', runText);
$('mode').addEventListener('change', runText);
$('showInfo').addEventListener('change', runText);
$('copyFixed').addEventListener('click', async () => {
  runText();
  const fixed = applyFixes(last.text, last.found);
  $('input').value = fixed;
  try { await navigator.clipboard.writeText(fixed); } catch {}
  runText();
});
$('file').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) await runDocx(f); e.target.value = ''; }); // same file can be chosen again (e.g. after unlocking Pro)
const drop = $('drop');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) runDocx(f); });
runText();
