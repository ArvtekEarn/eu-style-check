import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, applyFixes, summary } from '../lib/check.js';
import { RULES } from '../lib/rules.js';

const NB = ' ';
const hit = (text, rule, opts = {}) => check(text, opts).filter((f) => f.rule === rule);

// [text, rule, expected suggestion (NBSP written as ⍽), mode?]
const POSITIVE = [
  ['Signed on June 6, 2016 in Rome.', 'date-month-first', '6⍽June 2016'],
  ['Signed on Sept. 3rd 2021.', 'date-month-first', '3⍽September 2021'],
  ['the 6th of June', 'date-ordinal', '6⍽June'],
  ['held on 3 Feb. 2025 in Brussels', 'date-abbreviated-month', '3⍽February 2025'],
  ['received on 2016-07-23 by post', 'date-numeric', '23⍽July 2016'],
  ['received on 06/06/2016 by post', 'date-numeric', '6⍽June 2016'],
  ['OJ L 123, 06.06.2016, p. 1.', 'date-numeric', '6.6.2016'],
  ['on Wednesday, 15 May 2016', 'date-weekday-comma', 'Wednesday 15⍽May'],
  ['in the 1990’s', 'decade-apostrophe', '1990s'],
  ['from 2015-2016 onwards', 'range-from-dash', 'from 2015 to 2016'],
  ['between 2015–20 only', 'range-between-dash', 'between 2015 and 2020'],
  ['the 2021-2027 period', 'range-legal-dash', '2021 to 2027', 'legal'],
  ['the work programme 2025–2027', 'date-qualifier-after', 'the 2025–2027 work programme'],
  ['The report must be submitted until 1 March.', 'deadline-until', 'must be submitted by'],
  ['We meet at 9:30 sharp.', 'time-24h-leading-zero', '09:30'],
  ['Doors open at 14h30.', 'time-h-notation', '14:30'],
  ['Doors open at 14.00 hrs.', 'time-h-notation', '14:00'],
  ['at 09.15 a.m. today', 'time-12h-format', '9.15 a.m.'],
  ['at 9:00 pm today', 'time-12h-format', '9 p.m.'],
  ['at 12 p.m. sharp', 'time-12h-format', 'midday'],
  ['about 3 thousand people', 'number-mixed-words', '3⍽000'],
  ['EUR 5 mio for the project', 'number-abbrev-million', '5 million'],
  ['a budget of €2.4bn this year', 'money-m-bn-spacing', '€2.4⍽bn'],
  ['a total of 15,000 applications', 'thousands-comma', '15⍽000'],
  ['a total of 1.500.000 people', 'thousands-point', '1⍽500⍽000'],
  ['a total of 15 000 people', 'thousands-plain-space', '15⍽000'],
  ['growth of 2,5% a year', 'decimal-comma', '2.5'],
  ['growth of 25 % a year', 'percent-space', '25%'],
  ['growth of 25% a year', 'percent-legal-space', '25⍽%', 'legal'],
  ['growth of 25 percent a year', 'percent-word-with-figure', '25%'],
  ['It took 3 months to agree.', 'small-number-time-unit', 'three months'],
  ['a grant of 500 EUR each', 'currency-after-amount', 'EUR⍽500'],
  ['a grant of 2,5 million euros', 'currency-after-amount', 'EUR⍽2.5 million'],
  ['a grant of 500 EUR each', 'currency-after-amount', '€500', 'web'],
  ['a grant of € 500 each', 'currency-symbol-space', '€5'],
  ['a grant of EUR500 each', 'currency-iso-space', 'EUR⍽5'],
  ['a grant of €500 each', 'currency-symbol-not-web', 'EUR⍽500'],
  ['a grant of EUR 500 each', 'currency-iso-on-web', '€500', 'web'],
  ['ten euros each', 'euro-plural', 'euro'],
  ['paid in Euro by everyone', 'euro-capital', 'euro'],
  ['fifty eurocents', 'euro-cents', 'cent'],
  ['we will organize a seminar', 'spelling-ize', 'organise'],
  ['the organizations involved', 'spelling-ize', 'organisations'],
  ['we analyzed the data', 'spelling-yze', 'analysed'],
  ['the color of the centers', 'spelling-us', 'colour'],
  ['we focussed on it', 'spelling-us', 'focused'],
  ['the environnement policy', 'spelling-french', 'environment'],
  ['EU competitivity matters', 'spelling-french', 'competitiveness'],
  ['several fora exist', 'plural-fora', 'forums'],
  ['the judgement of the Court in Case C-123/20', 'judgment-legal', 'judgment'],
  ['some tools, eg Word, work', 'eg-ie-form', 'e.g.'],
  ['E.g. the Commission', 'eg-ie-form', 'e.g.'],
  ['tools, e.g., Word', 'eg-ie-comma', 'e.g.'],
  ['Mr. Smith arrived', 'contraction-point', 'Mr'],
  ['the E.U. budget', 'initialism-points', 'EU'],
  ['the INTERREG programme', 'acronym-case', 'Interreg'],
  ['he said "yes" loudly', 'quotes-straight-double', '‘yes’'],
  ["he said 'yes' loudly", 'quotes-straight-single', '‘yes’'],
  ['he said “yes” loudly', 'quotes-double-outer', '‘yes’'],
  ["the Commission's view", 'apostrophe-straight', '’'],
  ['the so-called ‘experts’ said', 'so-called-quotes', 'so-called experts'],
  ['Why ? Because.', 'space-before-punctuation', 'y?'],
  ['at 25°C in summer', 'degree-celsius', '25⍽°C'],
  ['all member states agreed', 'member-states-capital', 'Member States'],
  ['trade with the Czech Republic grew', 'country-name', 'Czechia'],
  ['exports to Turkey grew', 'country-name', 'Türkiye'],
  ['codes BE, DE, GR, FR', 'country-code-greece', 'EL'],
  ['the World Health Organisation said', 'annex1-org-name', 'World Health Organization'],
  ['the Organization for Economic Cooperation and Development', 'annex1-org-name', 'Organisation for Economic Co-operation and Development'],
  ['Germany, France, Belgium and Italy signed.', 'member-states-order', 'alphabetical: Belgium, France, Germany, Italy'],
  ['the chairman opened it', 'inclusive-language', 'chair'],
];

for (const [text, rule, want, mode] of POSITIVE) {
  test(`${rule}: ${text}`, () => {
    const got = hit(text, rule, { mode: mode || 'standard' });
    assert.ok(got.length >= 1, `expected ${rule} on «${text}», got ${JSON.stringify(check(text, { mode }).map((f) => f.rule))}`);
    assert.equal((got[0].suggestion || '').replaceAll(NB, '⍽').slice(0, want.length), want);
  });
}

// Correct EU-style text: no findings at all (errors or warnings or info).
const CLEAN = [
  'On 6 June 2016 the Member States agreed to organise a meeting at 09:30 in Brussels.',
  'The budget of EUR 15 000 was approved for the 2021–2027 period, i.e. by the Commission.',
  'Growth reached 2.5% in 2025, compared with 1.8% in 2024, and per capita income rose by twenty per cent.',
  'The World Health Organization and the Organisation for Economic Co-operation and Development met at 9.15 a.m.',
  'Belgium, Bulgaria, Czechia, Denmark and Germany signed; Austria, Finland, Spain and Sweden did not.',
  'Ms Jones said: ‘The so-called reform is “bold”, but late.’',
  'Prices rose from 2015 to 2016 and fell between 2017 and 2019, in the 1990s style.',
  'It took four months and 12 days; see Article 107(3)(d) TFEU and Case C-87/11, ECLI:EU:C:2013:10.',
  'Write to info@example.eu or visit https://example.eu/organize/2016-07-23 for details.',
  'The US Department of Defense and the Australian Labor Party were cited, as was the size of the prize.',
  'Interreg, Erasmus+ and Eurostat data cover 27 Member States; the euro area grew by 0.4% (OJ L 123, 6.6.2016, p. 1).',
  'The temperature was 25 °C at midday on Wednesday 15 May 2016.',
];
test('clean EU-style text gives no findings', () => {
  for (const t of CLEAN) assert.deepEqual(check(t).map((f) => `${f.rule}: ${f.text}`), [], t);
});

test('web mode allows comma thousands and the € symbol', () => {
  const t = 'Over 15,000 people received €500 each.';
  assert.equal(hit(t, 'thousands-comma', { mode: 'web' }).length, 0);
  assert.equal(hit(t, 'currency-symbol-not-web', { mode: 'web' }).length, 0);
  assert.equal(hit(t, 'thousands-comma').length, 1);
});

test('sentence start: abbreviation before a figure is not a sentence start', () => {
  assert.equal(hit('Use figures, e.g. 3 billion people.', 'sentence-starts-with-figure').length, 0);
  assert.equal(hit('It ended. 19 delegates attended.', 'sentence-starts-with-figure').length, 1);
  assert.equal(hit('32% of the funds went there.', 'sentence-starts-with-figure').length, 0);
});

test('document date line “Brussels, 29.1.2025” is not flagged', () => {
  assert.equal(hit('Brussels, 29.1.2025', 'date-numeric').length, 0);
});

test('applyFixes rewrites a bad sentence into house style', () => {
  const t = 'On June 6, 2016 the member states agreed to organize it, i.e., at 9:30.';
  assert.equal(applyFixes(t, check(t)), `On 6${NB}June 2016 the Member States agreed to organise it, i.e. at 09:30.`);
});

test('every rule has id, point, severity, modes and a message', () => {
  const ids = new Set();
  for (const r of RULES) {
    assert.ok(r.id && r.point && r.severity && r.modes?.length && r.message, r.id);
    assert.ok(!ids.has(r.id), `duplicate ${r.id}`); ids.add(r.id);
    assert.ok(r.re || r.run, r.id);
  }
  assert.ok(RULES.length >= 60);
});

test('summary counts by severity', () => {
  const s = summary(check('ten euros, 25 % and the colour'));
  assert.equal(s.error, 2);
  assert.equal(s.total, s.error + s.warning + s.info);
});

test('non-English paragraphs are skipped (bilingual files), English ones still checked', () => {
  const fr = 'Le budget de la Commission est de 2,5 millions et les États membres ont approuvé la proposition pour la période.';
  const pt = 'O valor total é de 700,00 euros para o projeto e não inclui as despesas de viagem dos participantes.';
  assert.equal(check(fr).length, 0);
  assert.equal(check(pt).length, 0);
  assert.ok(check(`${fr}\nThe budget is 2,5 million euros.`).some((f) => f.rule === 'decimal-comma'));
  assert.ok(check(pt, { englishOnly: false }).length > 0);
});

test('US month/day order is turned into a full date', () => {
  assert.equal(hit('filed on 06/22/2015 in Ohio', 'date-numeric')[0].suggestion, `22${NB}June 2015`);
});
