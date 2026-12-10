// EU English style rules, each tied to a point of the DGT English Style Guide
// (8th edition, last updated 12 August 2026) or its Country Compendium (August 2026).
// © European Union for the guide; reuse authorised with acknowledgement. Rule wording here is our paraphrase.
//
// A rule is either a regex rule { id, point, severity, modes, re, message, fix(m, ctx) -> suggestion|null, skip(m, ctx) -> bool }
// or a function rule { id, point, severity, modes, run(text, ctx) -> [{start, end, suggestion, message?}] }.
// modes: which modes the rule runs in ('standard' = Commission documents, 'legal' = legal acts / OJ, 'web' = web, press, graphics).

export const NBSP = '\u00A0';
const ALL = ['standard', 'legal', 'web'];
const NOT_WEB = ['standard', 'legal'];

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_ABBR = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const MONTH_RE = '(January|February|March|April|May|June|July|August|September|October|November|December|Jan\\.?|Feb\\.?|Mar\\.?|Apr\\.?|Jun\\.?|Jul\\.?|Aug\\.?|Sept?\\.?|Oct\\.?|Nov\\.?|Dec\\.?)';
const monthName = (s) => {
  const full = MONTHS.find((m) => m.toLowerCase() === s.toLowerCase());
  if (full) return full;
  return MONTHS[MONTH_ABBR[s.replace('.', '').toLowerCase()]];
};
const WEEKDAYS = '(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)';

// Member States in protocol order (ESG 23.2) and their codes (ISG 7.1).
export const PROTOCOL = ['Belgium', 'Bulgaria', 'Czechia', 'Denmark', 'Germany', 'Estonia', 'Ireland', 'Greece', 'Spain', 'France', 'Croatia', 'Italy', 'Cyprus', 'Latvia', 'Lithuania', 'Luxembourg', 'Hungary', 'Malta', 'Netherlands', 'Austria', 'Poland', 'Portugal', 'Romania', 'Slovenia', 'Slovakia', 'Finland', 'Sweden'];
export const CODES = ['BE', 'BG', 'CZ', 'DK', 'DE', 'EE', 'IE', 'EL', 'ES', 'FR', 'HR', 'IT', 'CY', 'LV', 'LT', 'LU', 'HU', 'MT', 'NL', 'AT', 'PL', 'PT', 'RO', 'SI', 'SK', 'FI', 'SE'];

// ESG Annex 1: international organisations whose names keep -z- (or other non-standard) spellings.
export const ANNEX1 = [
  'Customs Co-operation Council', 'European and Mediterranean Plant Protection Organization', 'European co-operation for Accreditation',
  'European Organization for Nuclear Research', 'Food and Agriculture Organization', 'International Center for Transitional Justice',
  'International Coffee Organization', 'International Civil Aviation Organization', 'International Labour Organization',
  'International Maritime Organization', 'International Organization for Migration', 'International Organization for Standardization',
  'International Organization for Succulent Plant Study', 'International Sugar Organization', 'International Union of Forest Research Organizations',
  'North Atlantic Treaty Organization', 'Organisation for Economic Co-operation and Development', 'Organization of African Unity',
  'Organization of Arab Petroleum Exporting Countries', 'Organization of the Black Sea Economic Cooperation', 'Organization of the Petroleum Exporting Countries',
  'Preparatory Commission for the Comprehensive Nuclear-Test-Ban Treaty Organization', 'United Nations Educational, Scientific and Cultural Organization',
  'United Nations Industrial Development Organization', 'World Customs Organization', 'World Health Organization',
  'World Intellectual Property Organization', 'World Meteorological Organization', 'World Tourism Organization', 'World Trade Organization',
];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Loose pattern for an Annex 1 name: Organi[sz]ation, Co-?operation, Labou?r, Cent(er|re) all accepted.
const looseName = (n) => esc(n)
  .replace(/Organi[sz]ation/g, 'Organi[sz]ation').replace(/Co-operation|Cooperation/g, 'Co-?operation')
  .replace(/co-operation/g, 'co-?operation').replace(/Labour/g, 'Labou?r').replace(/Center/g, 'Cent(?:er|re)')
  .replace(/Nuclear-Test-Ban/g, 'Nuclear[- ]Test[- ]Ban');
export const ANNEX1_RE = new RegExp('\\b(?:' + ANNEX1.map(looseName).join('|') + ')\\b', 'g');

// Words that are always -ize/-yze or simply contain "ize" and must not be flagged by the -ise rule.
const IZE_OK = /(?:^|[^a-z])(?:size|sizes|sized|sizing|seize|seizes|seized|seizing|seizure|prize|prizes|prized|capsize|capsized|capsizes|capsizing|maize|baize|assize|assizes|belize|frize|wizened|resize|resized|resizing|downsize|downsized|downsizing|oversize|oversized|undersized|outsize|outsized|bite-size|bite-sized|kingsize|kingsized|citizen|citizens|citizenship|denizen|denizens|ize)$/i;

// US → Irish/British spellings (ESG 3.1, 3.5, 3.7, 3.9, 3.10, 3.14, 6.11).
const US_UK = {
  color: 'colour', colors: 'colours', colored: 'coloured', coloring: 'colouring', colorful: 'colourful',
  behavior: 'behaviour', behaviors: 'behaviours', behavioral: 'behavioural', favor: 'favour', favors: 'favours', favorable: 'favourable', favorite: 'favourite', unfavorable: 'unfavourable',
  honor: 'honour', honors: 'honours', labor: 'labour', neighbor: 'neighbour', neighbors: 'neighbours', neighboring: 'neighbouring', neighborhood: 'neighbourhood',
  harbor: 'harbour', rumor: 'rumour', vigor: 'vigour', endeavor: 'endeavour', endeavors: 'endeavours',
  center: 'centre', centers: 'centres', centered: 'centred', theater: 'theatre', fiber: 'fibre', fibers: 'fibres', liter: 'litre', liters: 'litres',
  kilometer: 'kilometre', kilometers: 'kilometres', centimeter: 'centimetre', centimeters: 'centimetres', millimeter: 'millimetre', millimeters: 'millimetres',
  defense: 'defence', offense: 'offence', offenses: 'offences', catalog: 'catalogue', catalogs: 'catalogues',
  traveled: 'travelled', traveling: 'travelling', traveler: 'traveller', travelers: 'travellers', modeled: 'modelled', modeling: 'modelling',
  labeled: 'labelled', labeling: 'labelling', canceled: 'cancelled', canceling: 'cancelling', fueled: 'fuelled', fueling: 'fuelling',
  signaled: 'signalled', signaling: 'signalling', leveled: 'levelled', leveling: 'levelling', counselor: 'counsellor', counseling: 'counselling',
  jewelry: 'jewellery', gray: 'grey', aluminum: 'aluminium', fulfill: 'fulfil', fulfillment: 'fulfilment', enrollment: 'enrolment',
  installment: 'instalment', installments: 'instalments', skillful: 'skilful', willful: 'wilful', toward: 'towards',
  focussed: 'focused', focussing: 'focusing', benefitted: 'benefited', benefitting: 'benefiting', targetted: 'targeted', targetting: 'targeting',
  combatted: 'combated', combatting: 'combating', inputted: 'input', outputted: 'output', gramme: 'gram', grammes: 'grams', kilogramme: 'kilogram', kilogrammes: 'kilograms',
  connexion: 'connection', sizable: 'sizeable', salable: 'saleable', percent: 'per cent', etiology: 'aetiology', estrogen: 'oestrogen', cesium: 'caesium',
};
const US_POINT = { inputted: '3.14', outputted: '3.14', gramme: '3.10', grammes: '3.10', kilogramme: '3.10', kilogrammes: '3.10', connexion: '3.9', sizable: '3.5', salable: '3.5', percent: '6.11',
  focussed: '3.7', focussing: '3.7', benefitted: '3.7', benefitting: '3.7', targetted: '3.7', targetting: '3.7', combatted: '3.7', combatting: '3.7' };

// French interference (ESG 3.17).
const FR_EN = {
  adresse: 'address', environnement: 'environment', exemple: 'example', existant: 'existent', 'négociation': 'negotiation', negociation: 'negotiation',
  recommandation: 'recommendation', recommandations: 'recommendations', responsable: 'responsible', tarif: 'tariff', tarifs: 'tariffs',
  correspondance: 'correspondence', 'indépendance': 'independence', independance: 'independence', 'médecine': 'medicine', medecine: 'medicine',
  messager: 'messenger', 'négligeable': 'negligible', negligeable: 'negligible', appartement: 'apartment', competitivity: 'competitiveness',
  representativity: 'representativeness',
};

// Inclusive language (ESG 15).
const INCLUSIVE = [
  [/\bman-made\b/gi, 'human-made, artificial or manufactured'], [/\bmanpower\b/gi, 'staff or human resources'], [/\bmankind\b/gi, 'humanity'],
  [/\bman[- ]hours?\b/gi, 'labour hours'], [/\bchair(?:man|woman|men|women)\b/gi, 'chair'], [/\bthe man in the street\b/gi, 'the average person'],
  [/\bin layman[’']s terms\b/gi, 'in simple terms'],
];

const COUNTRY_NAMES = [
  [/\b(?:[Tt]he )?Czech Republic\b/g, 'Czechia', 'Country Compendium (Czechia)'], [/\bTurkey\b/g, 'Türkiye', 'Country Compendium (Türkiye)'],
  [/\b(?:the )?former Yugoslav Republic of Macedonia\b|\bFYROM\b/g, 'North Macedonia', '25'], [/\bHolland\b/g, 'the Netherlands', 'Country Compendium'],
  [/\bB(?:y)?elorussia\b/g, 'Belarus', 'Country Compendium'], [/\bIvory Coast\b/g, 'Côte d’Ivoire', 'Country Compendium'], [/\bSwaziland\b/g, 'Eswatini', 'Country Compendium'],
];

const ACRONYM_CASE = { INTERREG: 'Interreg', BENELUX: 'Benelux', ESPRIT: 'Esprit', HELIOS: 'Helios', RESIDER: 'Resider', TACIS: 'Tacis', PHARE: 'Phare',
  EUROSTAT: 'Eurostat', FRONTEX: 'Frontex', ERASMUS: 'Erasmus' };

const day = (d) => String(parseInt(d, 10));
const fullDate = (d, m, y) => `${day(d)}${NBSP}${MONTHS[m]} ${y}`;
const isOJ = (text, i) => /\bOJ\b[^.\n]{0,40}$/.test(text.slice(Math.max(0, i - 45), i));

// Is position i inside a ‘…’ quotation (single curly quotes)?
function insideSingleQuote(text, i) {
  const para = text.lastIndexOf('\n', i) + 1;
  const before = text.slice(para, i);
  let depth = 0;
  for (let k = 0; k < before.length; k++) {
    const c = before[k];
    if (c === '‘') depth++;
    else if (c === '’' && depth > 0 && !/[A-Za-z]/.test(before[k + 1] || '')) depth--;
  }
  return depth > 0;
}

const ABBR_BEFORE = /(?:\b(?:e\.g|i\.e|etc|cf|No|Nos|Art|para|p|pp|vol|Fig|ibid|approx|incl|Prof|Ltd|Inc|Co)\.)\s+$/;
// Does a sentence start at position i? With lineBreaks = true (docx: one paragraph per line) a newline is a boundary;
// otherwise (plain text that may be hard-wrapped) only a blank line is.
export function sentenceStart(text, i, lineBreaks = true) {
  if (i === 0) return true;
  const before = text.slice(Math.max(0, i - 12), i);
  if (lineBreaks ? /\n[ \t]*$/.test(before) : /\n[ \t]*\n[ \t]*$/.test(before)) return true;
  if (ABBR_BEFORE.test(before)) return false;
  return /[.!?][’'"”)]?\s+$/.test(before);
}

export const RULES = [
  // ---------- Dates and times (6.17–6.27) ----------
  { id: 'date-month-first', point: '6.17', severity: 'error', modes: ALL,
    re: new RegExp(`\\b${MONTH_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, 'g'),
    message: 'Write dates day-month-year in full, without a comma.',
    fix: (m) => `${day(m[2])}${NBSP}${monthName(m[1])} ${m[3]}` },
  { id: 'date-ordinal', point: '6.17', severity: 'error', modes: ALL,
    re: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)\\s+(?:of\\s+)?${MONTH_RE}(?!\\w)`, 'g'),
    message: 'No ordinal suffix in dates: write ‘6 June’.',
    fix: (m) => `${day(m[1])}${NBSP}${monthName(m[2])}` },
  { id: 'date-abbreviated-month', point: '6.17', severity: 'warning', modes: NOT_WEB,
    re: /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.?\s+(\d{4})\b/g,
    message: 'In running text write the month in full.',
    fix: (m) => `${day(m[1])}${NBSP}${monthName(m[2])} ${m[3]}` },
  { id: 'date-numeric', point: '6.17', severity: 'warning', modes: ALL,
    re: /\b(\d{1,2})([./-])(\d{1,2})\2(\d{4})\b|\b(\d{4})-(\d{2})-(\d{2})\b/g,
    message: 'In running text give dates in full (‘6 June 2016’); the short form 6.6.2016 is only for OJ references.',
    skip: (m, ctx) => {
      if (/\b(?:Brussels|Luxembourg|Strasbourg|Frankfurt am Main|The Hague),\s*$/.test(ctx.text.slice(Math.max(0, m.index - 25), m.index))) return true; // document date line
      if (m[5]) return false;
      if (isOJ(ctx.text, m.index)) return m[2] === '.' && !/^0/.test(m[1]) && !/^0/.test(m[3]);
      return false;
    },
    fix: (m, ctx) => {
      if (m[5]) { const mo = +m[6] - 1; return mo >= 0 && mo < 12 ? fullDate(m[7], mo, m[5]) : null; }
      const d = +m[1], mo = +m[3] - 1;
      if (isOJ(ctx.text, m.index)) return `${d}.${mo + 1}.${m[4]}`;
      if (mo >= 12 && d >= 1 && d <= 12 && mo < 31) return fullDate(m[3], d - 1, m[4]); // US month/day order
      return mo >= 0 && mo < 12 && d >= 1 && d <= 31 ? fullDate(m[1], mo, m[4]) : null;
    } },
  { id: 'date-weekday-comma', point: '6.17', severity: 'error', modes: ALL,
    re: new RegExp(`\\b${WEEKDAYS},\\s+(\\d{1,2})\\s+${MONTH_RE}`, 'g'),
    message: 'No comma after the day of the week: ‘Wednesday 15 May 2016’.',
    fix: (m) => `${m[1]} ${day(m[2])}${NBSP}${monthName(m[3])}` },
  { id: 'decade-apostrophe', point: '6.19', severity: 'error', modes: ALL,
    re: /\b(1[0-9]|20)(\d)0['’]s\b|(?<![\w’'])['’](\d)0s\b/g,
    message: 'Decades take no apostrophe: ‘the 1990s’.',
    fix: (m) => (m[1] ? `${m[1]}${m[2]}0s` : null) },
  { id: 'decade-words', point: '6.19', severity: 'warning', modes: ALL,
    re: /\bthe (twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)\b/gi,
    message: 'Write decades in figures: ‘the 1990s’, never ‘the nineties’.', fix: () => null },
  { id: 'range-from-dash', point: '6.21', severity: 'error', modes: ALL,
    re: /\bfrom (\d{4})\s?[-–]\s?(\d{2,4})\b/g, message: 'Write ‘from 2015 to 2016’, not ‘from 2015-2016’.',
    fix: (m) => `from ${m[1]} to ${m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]}` },
  { id: 'range-between-dash', point: '6.21', severity: 'error', modes: ALL,
    re: /\bbetween (\d{4})\s?[-–]\s?(\d{2,4})\b/g, message: 'Write ‘between 2015 and 2020’, not ‘between 2015-2020’.',
    fix: (m) => `between ${m[1]} and ${m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]}` },
  { id: 'range-legal-dash', point: '6.21', severity: 'warning', modes: ['legal'],
    re: /\b((?:19|20)\d{2})[-–]((?:19|20)\d{2})\b/g, message: 'In legislative texts use ‘to’ for year ranges: ‘2015 to 2021’.',
    fix: (m) => `${m[1]} to ${m[2]}` },
  { id: 'date-inclusive', point: '6.21', severity: 'info', modes: ALL,
    re: /\b((?:\d{1,2}\s+[A-Z][a-z]+\s+)?\d{4})\s*(\((?:both )?inclusive\)|inclusive)/g,
    message: '‘inclusive’ is superfluous after dates.', fix: (m) => m[1] },
  { id: 'date-qualifier-after', point: '6.25', severity: 'info', modes: ALL,
    re: /\b(?:the )(work programme|action plan|financial year|annual report|budget|strategy|period)\s+((?:19|20)\d{2}(?:[–/-](?:19|20)?\d{2})?)\b/g,
    message: 'Dates usually precede what they qualify: ‘the 2015–2019 work programme’ (unless it is an exact title).',
    fix: (m) => (m[1] === 'period' ? `the ${m[2]} period (or: from … to …)` : `the ${m[2]} ${m[1]}`) },
  { id: 'deadline-until', point: '6.23', severity: 'warning', modes: ALL,
    re: /\b(must|shall|should|will|to|has to|have to) be (submitted|completed|sent|received|done|paid|delivered|finished|returned|filed|adopted) until\b/g,
    message: 'For a deadline use ‘by’, not ‘until’.', fix: (m) => `${m[1]} be ${m[2]} by` },
  { id: 'time-24h-leading-zero', point: '6.26', severity: 'warning', modes: ALL,
    re: /(?<![\d:.,/])([0-9]):([0-5]\d)(?![\d:])(?!\s?(?:a\.?m|p\.?m|AM|PM))/g,
    message: '24-hour times take a leading zero and a colon: ‘09:30’.',
    skip: (m, ctx) => /scale|ratio|odds|ECLI|^\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 12), m.index)) || /ECLI:/.test(ctx.text.slice(Math.max(0, m.index - 30), m.index)),
    fix: (m) => `0${m[1]}:${m[2]}` },
  { id: 'time-h-notation', point: '6.26', severity: 'error', modes: ALL,
    re: /\b([01]?\d|2[0-3])(?:h([0-5]\d)|[:.]([0-5]\d)\s?(?:h|hrs)\b)/g,
    message: 'Times take no ‘h’ or ‘hrs’: write ‘14:00’ (‘h’ is only for durations, 6.27).',
    fix: (m) => `${String(m[1]).padStart(2, '0')}:${m[2] || m[3] || '00'}` },
  { id: 'time-12h-format', point: '6.26', severity: 'warning', modes: ALL,
    re: /\b(\d{1,2})(?:[:.](\d{2}))?\s?(a\.m\.|p\.m\.|a\.m|p\.m|am|pm|AM|PM|A\.M\.|P\.M\.)(?![A-Za-z])/g,
    message: '12-hour times: point, no leading zero, no ‘.00’: ‘9.15 a.m.’, ‘9 a.m.’; prefer ‘midday’/‘midnight’ to 12 p.m./12 a.m.',
    skip: (m) => {
      const want = canonical12(m);
      return want === m[0] || want === m[0] + '.';
    },
    fix: (m) => canonical12(m) },

  // ---------- Numbers (6.1–6.16) ----------
  { id: 'number-mixed-words', point: '6.1', severity: 'error', modes: ALL,
    re: /\b(\d{1,3})\s(hundred|thousand)\b/g,
    message: 'Do not mix figures and ‘hundred’/‘thousand’: ‘3 000’ or ‘three thousand’ (million/billion are fine).',
    fix: (m) => (m[2] === 'hundred' ? `${m[1]}00` : `${m[1]}${NBSP}000`) },
  { id: 'number-abbrev-million', point: '6.7', severity: 'error', modes: ALL,
    re: /\b(\d+(?:[.,]\d+)?)\s?(mio|Mio|MIO|mln|Mln|mill\.|bio|Bio|bln|Bln|Mrd|mrd)(?![a-zA-Z])/g,
    message: 'Do not abbreviate million/billion as mio, mln, bio, bln: write ‘million’ or, for money, ‘m’/‘bn’.',
    fix: (m) => `${m[1].replace(',', '.')} ${/^(mio|mln|mill)/i.test(m[2]) ? 'million' : 'billion'}` },
  { id: 'number-k-money', point: '6.7', severity: 'error', modes: ALL,
    re: /(?:€|EUR\s?|USD\s?|\$|£)(\d+(?:\.\d+)?)\s?[kK]\b|\b(\d+(?:\.\d+)?)\s?[kK]\s?(?:€|EUR\b|euro\b)/g,
    message: 'Do not use ‘k’ for thousands in amounts.', fix: () => null },
  { id: 'money-m-bn-spacing', point: '6.7', severity: 'warning', modes: ALL,
    re: /((?:€|EUR\s|USD\s|\$|£)\s?\d+(?:\.\d+)?)(M|B|bn|m|mn|Mn|bln)\b(?![\w-])|((?:€|EUR\s|USD\s|\$|£)\s?\d+(?:\.\d+)?)\s(M|B|mn|Mn)\b/g,
    message: 'Abbreviate money as ‘€2.4 m’ / ‘€9.45 bn’: hard space before, no point after.',
    fix: (m) => `${(m[1] || m[3])}${NBSP}${/^(B|bln|bn)$/.test(m[2] || m[4]) ? 'bn' : 'm'}` },
  { id: 'thousands-comma', point: '6.5', severity: 'error', modes: NOT_WEB,
    re: /(?<![\d.,])(\d{1,3}(?:,\d{3})+)(\.\d+)?(?![\d,])/g,
    message: 'Separate thousands with a hard space, not a comma: ‘15 000’ (commas only on the web, in press releases and graphics).',
    fix: (m) => m[1].replace(/,/g, NBSP) + (m[2] || '') },
  { id: 'thousands-point', point: '6.5', severity: 'warning', modes: ALL,
    re: /(?<![\d.,])(\d{1,3}(?:\.\d{3}){2,}|\d{1,3}\.\d{3}(?=\s?(?:€|EUR|euro|people|persons|inhabitants|jobs|tonnes|participants|applications|students|staff|employees|companies|projects)))(?![\d.]\d)/g,
    message: 'In English the point is the decimal separator; group thousands with a hard space: ‘15 000’.',
    skip: (m, ctx) => isOJ(ctx.text, m.index) || /\b(?:v|version|ver)\.?\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 10), m.index)),
    fix: (m) => m[1].replace(/\./g, NBSP) },
  { id: 'thousands-plain-space', point: '6.5', severity: 'info', modes: NOT_WEB,
    re: /(?<![\d.,])[1-9]\d{0,2}(?: \d{3})+(?![\d])/g,
    message: 'Use a hard (non-breaking) space between thousands so the number never splits across lines (Word: Ctrl+Shift+Space).',
    skip: (m, ctx) => /\b(?:Article|Articles|point|points|No|Nos|Annex|paragraph|page|pp?\.|Case|Regulation|Directive|Decision)\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 14), m.index)) || /^\d{4} \d{3}$/.test(m[0]) && /\b(19|20)\d{2}$/.test(m[0].slice(0, 4)),
    fix: (m) => m[0].replace(/ /g, NBSP) },
  { id: 'decimal-comma', point: '6.10', severity: 'error', modes: ALL,
    re: /(?<![\d.,])(\d+),(\d{1,2}|\d{4,})(?![\d,])(?=\s?(?:%|per cent|million|billion|m\b|bn\b|°|kg|km|t\b|ha\b|EUR|€|\s|[.;:)]|$))/g,
    message: 'English uses a decimal point, not a comma: ‘2.5’.',
    skip: (m, ctx) => /^\s?(?:and|or|to)\b/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 5)) || /,\s?$/.test(ctx.text.slice(Math.max(0, m.index - 2), m.index)) || /\b(?:Articles?|points?|paragraphs?|Annex(?:es)?)\s+$/i.test(ctx.text.slice(Math.max(0, m.index - 12), m.index)),
    fix: (m) => `${m[1]}.${m[2]}` },
  { id: 'percent-space', point: '6.11', severity: 'error', modes: ['standard', 'web'],
    re: /(?<![\d.])(\d+(?:\.\d+)?)[ \u00A0\u202F]%/g, message: 'Close the per cent sign up to the figure: ‘25%’ (a hard space only in legal acts and external communication).',
    fix: (m) => `${m[1]}%` },
  { id: 'percent-legal-space', point: '6.11', severity: 'warning', modes: ['legal'],
    re: /(?<![\d.])(\d+(?:\.\d+)?)( ?)%/g, message: 'In legal acts and preparatory documents put a hard space before %: ‘25 %’.',
    fix: (m) => `${m[1]}${NBSP}%` },
  { id: 'percent-word-with-figure', point: '6.11', severity: 'warning', modes: ALL,
    re: /\b(\d+(?:\.\d+)?)\s?(?:percent|per cent|pct\.?|p\.c\.)(?!\w)/g, message: 'With figures use the % sign: ‘25%’; ‘per cent’ goes with numbers in words.',
    fix: (m, ctx) => (ctx.mode === 'legal' ? `${m[1]}${NBSP}%` : `${m[1]}%`) },
  { id: 'sentence-starts-with-figure', point: '6.4', severity: 'info', modes: ALL,
    re: /(?<![\w.,\u00A0-])(\d(?:[\d \u00A0,]*\d)?)(?=\s+[a-z])/g,
    message: 'A sentence starting with a figure looks out of place: write it out or reword (percentages are fine).',
    skip: (m, ctx) => /^\s*%/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 2)) || !sentenceStart(ctx.text, m.index, ctx.lineBreaks),
    fix: () => null },
  { id: 'small-number-time-unit', point: '6.1', severity: 'info', modes: ['standard', 'legal'],
    re: /(?<![\d.,–\-/])\b([1-9])\s(days?|weeks?|months?|years?|decades?|centur(?:y|ies))\b(?!\s?[–-])/g,
    message: 'Write one to nine in words before units of time: ‘four months’.',
    skip: (m, ctx) => /(?:Article|point|Annex|paragraph|No|page|\d\s?(?:to|and|or|[–-]))\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 12), m.index)) || /\b(?:\d{2,}|[1-9]\d*)\s+(?:days?|weeks?|months?|years?)\b/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 30)),
    fix: (m) => `${['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][+m[1] - 1]} ${m[2]}` },

  // ---------- Currencies (8.1–8.5) ----------
  { id: 'currency-after-amount', point: '8.1', severity: 'error', modes: ALL,
    re: /(?<![\w€])(\d[\d \u00A0,.]*\d|\d)((?:\s(?:million|billion|m|bn))?)\s?(EUR|€|euros?)(?![\w])/g,
    message: 'Put the currency before the amount: ‘EUR 500’ (or ‘€500’ on the web, in press releases and graphics).',
    fix: (m, ctx) => {
      let n = m[1].replace(/,(\d{1,2})$/, '.$1');
      if (ctx.mode !== 'web') n = n.replace(/,(?=\d{3}\b)/g, NBSP);
      return ctx.mode === 'web' ? `€${n}${m[2] ? NBSP + m[2].trim() : ''}` : `EUR${NBSP}${n}${m[2] ? ' ' + m[2].trim() : ''}`;
    } },
  { id: 'currency-symbol-space', point: '8.1', severity: 'error', modes: ALL,
    re: /€[ \u00A0]+(\d)/g, message: 'Close the € symbol up to the figure: ‘€500’.', fix: (m) => `€${m[1]}` },
  { id: 'currency-iso-space', point: '8.1', severity: 'error', modes: ALL,
    re: /\b(EUR|USD|GBP|CHF|JPY|CNY|SEK|DKK|PLN|CZK|HUF|RON|BGN|NOK)(\d)/g, message: 'Put a hard space between the ISO code and the amount: ‘EUR 500’.',
    fix: (m) => `${m[1]}${NBSP}${m[2]}` },
  { id: 'currency-symbol-not-web', point: '8.1', severity: 'warning', modes: NOT_WEB,
    re: /(?<![\w])€(\d(?:[\d \u00A0,.]*\d)?)/g,
    message: 'In documents and legal acts use the ISO code: ‘EUR 500’ (the € symbol is for the web, press releases and graphics).',
    fix: (m) => `EUR${NBSP}${m[1].trimEnd()}` },
  { id: 'currency-iso-on-web', point: '8.1', severity: 'info', modes: ['web'],
    re: /\bEUR[ \u00A0](\d[\d \u00A0,.]*)/g, message: 'On the web and in press releases the € symbol is used: ‘€500’.',
    fix: (m) => `€${m[1].trimEnd()}` },
  { id: 'euro-plural', point: '8.5', severity: 'error', modes: ALL,
    re: /\b(E|e)uros\b/g, message: 'The plural of euro is ‘euro’.', fix: () => 'euro' },
  { id: 'euro-capital', point: '8.5', severity: 'warning', modes: ALL,
    re: /\bEuro\b(?![-‐]|\s?(?:\d|[A-Z]))/g, message: '‘euro’ is written in lower case.',
    skip: (m, ctx) => sentenceStart(ctx.text, m.index, ctx.lineBreaks), fix: () => 'euro' },
  { id: 'euro-cents', point: '8.5', severity: 'info', modes: ALL,
    re: /\b(?:euro[- ]?cents?|eurocents?)\b|\b(\d+)\s+cents\b/g, message: 'Use the invariable ‘cent’ (compulsory in legal acts).',
    skip: (m, ctx) => !m[0].includes('euro') && !/euro|EUR|€/i.test(sentenceOf(ctx.text, m.index)),
    fix: (m) => (m[1] ? `${m[1]} cent` : 'cent') },

  // ---------- Spelling (3.x) ----------
  { id: 'spelling-ize', point: '3.2', severity: 'error', modes: ALL,
    re: /\b([A-Za-z]*?)(iz)(e|es|ed|ing|ation|ations|ational|er|ers|able)\b/g,
    message: 'Use the -ise spelling (organise, organisation) except in the official names of non-EU bodies (3.3, Annex 1).',
    skip: (m) => IZE_OK.test(m[0].toLowerCase()) || m[1].length < 2,
    fix: (m) => `${m[1]}is${m[3]}`,
    severityFor: (m) => (/^[A-Z]/.test(m[0]) ? 'warning' : 'error') },
  { id: 'spelling-yze', point: '3.4', severity: 'error', modes: ALL,
    re: /\b(analy|paraly|cataly|dialy|electroly|hydroly)z(e|es|ed|ing|er|ers)\b/gi, message: 'Only -yse is correct: analyse, paralyse.',
    fix: (m) => `${m[1]}s${m[2]}` },
  { id: 'spelling-us', point: '3.1', severity: 'error', modes: ALL,
    re: new RegExp(`\\b(${Object.keys(US_UK).join('|')})\\b`, 'gi'),
    message: 'Use Irish/British spelling.',
    skip: (m, ctx) => {
      const w = m[1].toLowerCase();
      if (w === 'percent') return /\d\s?$/.test(ctx.text.slice(Math.max(0, m.index - 2), m.index)); // handled by percent-word-with-figure
      if (/^(center|centers)$/.test(w) && /International\s+$/.test(ctx.text.slice(Math.max(0, m.index - 15), m.index))) return true;
      if (w === 'defense' && /Department of\s+$/.test(ctx.text.slice(Math.max(0, m.index - 15), m.index))) return true;
      if (w === 'labor' && /Labor\s+Party|Department\s+of\s+Labor|Labor\s+Day/.test(ctx.text.slice(m.index - 15, m.index + 12))) return true;
      return false;
    },
    fix: (m) => matchCase(m[1], US_UK[m[1].toLowerCase()]),
    pointFor: (m) => US_POINT[m[1].toLowerCase()] || '3.1' },
  { id: 'spelling-french', point: '3.17', severity: 'error', modes: ALL,
    re: new RegExp(`(?<![\\p{L}])(${Object.keys(FR_EN).join('|')})(?![\\p{L}])`, 'giu'),
    message: 'French interference: use the English spelling.',
    skip: (m, ctx) => /[àâçéèêëîïôûùüÿœ]/i.test(sentenceOf(ctx.text, m.index).replace(m[0], '')) && /\b(le|la|les|des|du|une?|et)\b/.test(sentenceOf(ctx.text, m.index)),
    fix: (m) => matchCase(m[1], FR_EN[m[1].toLowerCase()]) },
  { id: 'plural-fora', point: '3.15', severity: 'warning', modes: ALL,
    re: /\bfora\b/g, message: 'The plural of forum is ‘forums’ (‘fora’ only for ancient Rome).', fix: () => 'forums' },
  { id: 'judgment-legal', point: '3.13', severity: 'warning', modes: ALL,
    re: /\b(J|j)udgements?\b/g, message: 'In legal contexts write ‘judgment’ (‘judgement’ elsewhere).',
    skip: (m, ctx) => !/\b(Court|CJEU|Tribunal|ECLI|Case|case law|v\.? |C-\d+\/\d+|T-\d+\/\d+|ruling|judges?\b)/.test(sentenceOf(ctx.text, m.index)),
    fix: (m) => m[0].replace(/udgement/, 'udgment') },

  // ---------- Abbreviations (7.x) ----------
  { id: 'eg-ie-form', point: '7.4', severity: 'error', modes: ALL,
    re: /(?<![\w.\/-])(?:(e)\.?(g)\.?|(i)\.?(e)\.?|(E)\.(g)\.|(I)\.(e)\.)(?=[\s,:;)])/g,
    message: '‘e.g.’ and ‘i.e.’ take two points and are never capitalised.',
    skip: (m) => m[0] === 'e.g.' || m[0] === 'i.e.',
    fix: (m) => (/g/i.test(m[0]) ? 'e.g.' : 'i.e.') },
  { id: 'eg-ie-comma', point: '7.10', severity: 'error', modes: ALL,
    re: /\b(e\.g\.|i\.e\.),/g, message: 'No comma after ‘e.g.’ or ‘i.e.’.', fix: (m) => m[1] },
  { id: 'contraction-point', point: '7.2', severity: 'error', modes: ALL,
    re: /\b(Mr|Mrs|Ms|Dr|Messrs)\.(?=\s)/g, message: 'Contractions (Mr, Mrs, Ms, Dr) take no point.', fix: (m) => m[1] },
  { id: 'initialism-points', point: '7.2', severity: 'error', modes: ALL,
    re: /(?<![\w.])(E\.U\.|U\.S\.A\.|U\.S\.|U\.K\.|U\.N\.|E\.C\.|E\.C\.B\.|N\.G\.O\.)(?![\w])/g, message: 'Initialisms are written without points: EU, US, UK, UN.',
    fix: (m) => m[1].replace(/\./g, '') },
  { id: 'acronym-case', point: '7.3', severity: 'warning', modes: ALL,
    re: new RegExp(`\\b(${Object.keys(ACRONYM_CASE).join('|')})\\b`, 'g'), message: 'Acronyms of six letters or more (and these names) take an initial capital only.',
    fix: (m) => ACRONYM_CASE[m[1]] },

  // ---------- Punctuation and quotation marks (2.x) ----------
  { id: 'quotes-straight-double', point: '2.29', severity: 'error', modes: ALL,
    re: /"([^"\n]{1,300})"/g, message: 'Use curly single quotation marks: ‘…’ (double only for a quote within a quote).',
    fix: (m, ctx) => (insideSingleQuote(ctx.text, m.index) ? `“${m[1]}”` : `‘${m[1]}’`) },
  { id: 'quotes-straight-single', point: '2.29', severity: 'error', modes: ALL,
    re: /(?<=^|[\s(\[—–-])'([^'\n]{1,300}?)'(?=$|[\s.,;:!?)\]—–"”])/g, message: 'Use curly quotation marks: ‘…’.',
    fix: (m) => `‘${m[1]}’` },
  { id: 'quotes-double-outer', point: '2.30', severity: 'warning', modes: ALL,
    re: /“([^”\n]{1,300})”/g, message: 'Single quotation marks for quotes; double only for a quote within a quote.',
    skip: (m, ctx) => insideSingleQuote(ctx.text, m.index), fix: (m) => `‘${m[1]}’` },
  { id: 'apostrophe-straight', point: '2.29', severity: 'info', modes: NOT_WEB,
    re: /(?<=[A-Za-z])'(?=[A-Za-z])|(?<=[sS])'(?=\s)/g, message: 'Use the curly apostrophe (’).', fix: () => '’' },
  { id: 'so-called-quotes', point: '2.36', severity: 'warning', modes: ALL,
    re: /\bso[- ]called\s+[‘'"“]([^’'"”\n]{1,80})[’'"”]/gi, message: 'Do not put the term after ‘so-called’ in quotation marks (and use ‘so-called’ only to distance yourself).',
    fix: (m) => `so-called ${m[1]}` },
  { id: 'so-called-hyphen', point: '2.36', severity: 'warning', modes: ALL,
    re: /\bso called\b(?=\s+[‘'"“]?[a-zA-Z])/gi, message: 'Write ‘so-called’ with a hyphen.', fix: () => 'so-called' },
  { id: 'space-before-punctuation', point: '2.26', severity: 'error', modes: ALL,
    re: /(\S)[ \u00A0\u202F]+([!?;:])(?=\s|$)/g, message: 'No space before ! ? ; : in English (French spacing).',
    skip: (m) => (/\d$/.test(m[1]) && m[2] === ':') || /[.,;:!?(]/.test(m[1]),
    fix: (m) => `${m[1]}${m[2]}` },

  // ---------- Units (7.26) ----------
  { id: 'degree-celsius', point: '7.26', severity: 'error', modes: ALL,
    re: /(?<![\d.])(\d+(?:\.\d+)?)(?:°\s?C|º\s?C)\b/g, message: 'Hard space before the degree sign in temperatures: ‘25 °C’.', fix: (m) => `${m[1]}${NBSP}°C` },

  // ---------- EU names (4.16, 23, Annex 1, Country Compendium) ----------
  { id: 'member-states-capital', point: '4.16', severity: 'warning', modes: ALL,
    re: /\b(member [sS]tates?|Member states?)\b/g, message: '‘Member State(s)’ takes capitals when it means the EU Member States.',
    skip: (m, ctx) => /\b(UN|United Nations|Council of Europe|NATO|OECD|WTO|federal|US)\b/.test(sentenceOf(ctx.text, m.index)),
    fix: (m) => (m[1].toLowerCase().endsWith('s') ? 'Member States' : 'Member State') },
  { id: 'country-name', point: 'Country Compendium', severity: 'warning', modes: ALL,
    message: 'Use the current short country name (Czechia, Türkiye, North Macedonia, the Netherlands…).',
    run: (text) => {
      const out = [];
      for (const [re, fixTo, point] of COUNTRY_NAMES) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) {
          if (fixTo === 'Czechia' && /Treaty of Accession|Treaty concerning the accession|20(0[3-9]|1[0-6])\b/i.test(sentenceOf(text, m.index))) continue;
          if (fixTo === 'Türkiye' && /\b(turkey|roast|Christmas|Thanksgiving)\b/i.test(sentenceOf(text, m.index).replace(m[0], ''))) continue;
          out.push({ start: m.index, end: m.index + m[0].length, suggestion: fixTo, point, message: `Use the current short name: ‘${fixTo}’ (except in historical or official titles).` });
        }
      }
      return out;
    } },
  { id: 'country-code-greece', point: 'ISG 7.1', severity: 'warning', modes: ALL,
    message: 'EU country codes: EL for Greece, UK for the United Kingdom.',
    run: (text) => {
      const out = [];
      const re = /\b(GR|GB)\b/g;
      let m;
      while ((m = re.exec(text))) {
        const around = text.slice(Math.max(0, m.index - 80), m.index + 80);
        const n = (around.match(new RegExp(`\\b(${CODES.join('|')})\\b`, 'g')) || []).length;
        if (n >= 2) out.push({ start: m.index, end: m.index + 2, suggestion: m[1] === 'GR' ? 'EL' : 'UK', message: m[1] === 'GR' ? 'The EU code for Greece is EL.' : 'EU texts use UK for the United Kingdom.' });
      }
      return out;
    } },
  { id: 'annex1-org-name', point: 'Annex 1', severity: 'error', modes: ALL,
    message: 'International organisations keep their own spelling (Annex 1): World Health Organization, OECD with -s-.',
    run: (text) => {
      const out = [];
      ANNEX1_RE.lastIndex = 0;
      let m;
      while ((m = ANNEX1_RE.exec(text))) {
        const canon = ANNEX1.find((n) => new RegExp('^' + looseName(n) + '$').test(m[0]));
        if (canon && canon !== m[0]) out.push({ start: m.index, end: m.index + m[0].length, suggestion: canon, message: 'This organisation keeps its own official spelling (ESG Annex 1).' });
      }
      return out;
    } },
  { id: 'member-states-order', point: '23.1', severity: 'warning', modes: ALL,
    message: 'Lists of Member States in English alphabetical or protocol order.',
    run: (text) => checkStateLists(text) },

  // ---------- Inclusive language (15) ----------
  { id: 'inclusive-language', point: '15', severity: 'info', modes: ALL,
    message: 'Gender-neutral wording (chair, staff, human-made).',
    run: (text) => {
      const out = [];
      for (const [re, alt] of INCLUSIVE) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text))) out.push({ start: m.index, end: m.index + m[0].length, suggestion: alt, message: 'Prefer gender-neutral wording.' });
      }
      return out;
    } },
];

function canonical12(m) {
  const h = parseInt(m[1], 10), mm = m[2];
  const pm = /p/i.test(m[3]);
  if (h === 12 && (!mm || mm === '00')) return pm ? 'midday' : 'midnight';
  return `${h}${mm && mm !== '00' ? '.' + mm : ''} ${pm ? 'p.m.' : 'a.m.'}`;
}

export function matchCase(src, word) {
  if (src === src.toUpperCase() && src.length > 1) return word.toUpperCase();
  if (src[0] === src[0].toUpperCase()) return word[0].toUpperCase() + word.slice(1);
  return word;
}

export function sentenceOf(text, i) {
  const s = Math.max(text.lastIndexOf('. ', i), text.lastIndexOf('\n', i), -1) + 1;
  let e = text.slice(i).search(/\.\s|\n/);
  e = e < 0 ? text.length : i + e + 1;
  return text.slice(s, e);
}

// Lists of four or more Member State names must be in English alphabetical or protocol order (ESG 23.1–23.2).
const STATE_ALIASES = { 'Czech Republic': 'Czechia', 'the Netherlands': 'Netherlands' };
const STATE_RE = new RegExp(`\\b(?:${['the Netherlands', 'Czech Republic', ...PROTOCOL].map(esc).join('|')})\\b`, 'g');
function checkStateLists(text) {
  const out = [];
  const sep = /^(?:,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+)$/;
  STATE_RE.lastIndex = 0;
  let m, run = [];
  const flush = () => {
    if (run.length >= 4) {
      const names = run.map((r) => STATE_ALIASES[r.name] || r.name);
      const protoIdx = names.map((n) => PROTOCOL.indexOf(n));
      const isProto = protoIdx.every((v, k) => k === 0 || v > protoIdx[k - 1]);
      const isAlpha = names.every((n, k) => k === 0 || names[k - 1].localeCompare(n, 'en') < 0);
      if (!isProto && !isAlpha) {
        const sorted = [...names].sort((a, b) => a.localeCompare(b, 'en'));
        out.push({ start: run[0].start, end: run[run.length - 1].end, suggestion: `alphabetical: ${sorted.join(', ')}`,
          message: 'List Member States in English alphabetical order, or in protocol order (Belgium, Bulgaria, Czechia, Denmark, Germany, …).' });
      }
    }
    run = [];
  };
  while ((m = STATE_RE.exec(text))) {
    const item = { name: m[0], start: m.index, end: m.index + m[0].length };
    if (run.length && !sep.test(text.slice(run[run.length - 1].end, item.start))) flush();
    run.push(item);
  }
  flush();
  return out;
}
