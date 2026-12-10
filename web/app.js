import { check, summary, applyFixes } from '../lib/check.js';
import { annotateDocx } from '../lib/docx.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const show = (s) => esc(s).replace(/ /g, '<span title="hard space">⍽</span>');
let last = { text: '', found: [] };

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
  try { res = annotateDocx(bytes, opts()); } catch (e) { $('summary').textContent = `Could not read ${file.name}: ${e.message}`; return; }
  render('', res.findings, `${file.name}: `);
  const name = file.name.replace(/\.docx$/i, '') + ' (EU style comments).docx';
  const url = URL.createObjectURL(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.id = 'download'; a.textContent = `Download ${name}`;
  $('summary').append(' ', a);
}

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
$('file').addEventListener('change', (e) => e.target.files[0] && runDocx(e.target.files[0]));
const drop = $('drop');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) runDocx(f); });
runText();
