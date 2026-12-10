import { check, summary, applyFixes } from '../lib/check.js';
import { annotateDocx } from '../lib/docx.js';
import { proAvailable, activate, checkSaved, deactivate, commentLimit } from '../lib/licence.js';
import config from './config.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const show = (s) => esc(s).replace(/ /g, '<span title="hard space">⍽</span>');
let last = { text: '', found: [] };
let pro = false;
const store = (() => { try { return window.localStorage; } catch { return null; } })();

function renderPro(state = {}) {
  const box = $('pro');
  const lim = config.freeCommentLimit;
  if (!proAvailable(config)) {
    box.dataset.state = 'soon';
    box.innerHTML = `<strong>Free:</strong> text checks are unlimited; a Word file gets comments on its first ${lim} findings (all are listed on the page). <strong>Pro</strong> (every finding commented, plus the Claude skill): coming soon.`;
    return;
  }
  if (pro) {
    box.dataset.state = 'pro';
    box.innerHTML = `<strong>Pro is active</strong>${state.licence && state.licence.email ? ' for ' + esc(state.licence.email) : ''}${state.offline ? ' (offline, checked recently)' : ''}: every finding gets a Word comment. <button id="proRemove" type="button">Remove from this browser</button>`;
    $('proRemove').onclick = async () => { await deactivate({ storage: store }); pro = false; renderPro(); };
    return;
  }
  box.dataset.state = 'free';
  box.innerHTML = `<strong>Free:</strong> a Word file gets comments on its first ${lim} findings. <a id="proBuy" href="${esc(config.lemonSqueezy.checkoutUrl)}" target="_blank" rel="noopener">Get Pro (${esc(config.price)})</a> for every finding.
    <span class="row"><input id="proKey" placeholder="Pro licence key" autocomplete="off" size="40"> <button id="proUnlock" type="button">Unlock</button></span>
    <span id="proMsg" class="muted">${state.error ? esc(state.error) : ''}</span>`;
  $('proUnlock').onclick = async () => {
    $('proMsg').textContent = 'Checking…';
    const r = await activate($('proKey').value, { config, storage: store });
    if (r.ok) { pro = true; renderPro(r); } else $('proMsg').textContent = r.error;
  };
}

function opts() {
  return { mode: $('mode').value, minSeverity: $('showInfo').checked ? 'info' : 'warning' };
}

function render(text, found, label) {
  const s = summary(found);
  $('summary').textContent = `${label}${s.total} finding(s): ${s.error} error, ${s.warning} warning, ${s.info} tip(s).`;
  let html = '', pos = 0;
  for (const f of found) {
    if (f.start < pos) continue;
    html += show(text.slice(pos, f.start)) + `<mark class="${f.severity}" title="${esc(f.message)}">${show(f.text)}</mark>`;
    pos = f.end;
  }
  $('preview').innerHTML = html + show(text.slice(pos));
  $('preview').hidden = !text;
  $('findings').innerHTML = found.map((f) => `<li><span class="sev ${f.severity}">${f.severity}</span>‘${show(f.text)}’${f.suggestion != null ? ` → <strong>‘${show(f.suggestion)}’</strong>` : ''}<br>${esc(f.message)} <span class="pt">ESG ${esc(f.point)} · ${f.paragraph ? 'paragraph ' + f.paragraph : 'line ' + f.line}</span></li>`).join('');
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
  try { res = annotateDocx(bytes, { ...opts(), maxComments: commentLimit(config, pro) }); } catch (e) { $('summary').textContent = `Could not read ${file.name}: ${e.message}`; return; }
  render('', res.findings, `${file.name}: `);
  const name = file.name.replace(/\.docx$/i, '') + ' (EU style comments).docx';
  const url = URL.createObjectURL(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.id = 'download'; a.textContent = `Download ${name}`;
  $('summary').append(' ', a);
  if (res.skipped) {
    const note = document.createElement('div');
    note.id = 'limitNote'; note.className = 'limit';
    note.textContent = `Free version: the Word file has comments on the first ${res.commented} of ${res.findings.length} findings; all ${res.findings.length} are listed below. ` +
      (proAvailable(config) ? 'Pro comments every finding.' : 'Pro (every finding commented) is coming soon.');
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
