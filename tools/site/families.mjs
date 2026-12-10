// One SEO page per rule family. Examples are run through the real engine at build time (tools/build_site.mjs):
// "after" is the engine's own fix unless an example gives `after` (rules without an automatic fix).
// tests/site.test.mjs checks every example: "before" is flagged by a rule of the family, "after" is clean.
export const FAMILIES = [
  {
    slug: 'date-format',
    title: 'EU style guide date format: how to write dates and times in Commission English',
    h1: 'Dates and times in EU English',
    description: 'How the European Commission’s English Style Guide writes dates (6 June 2016), year ranges, decades and times (09:30, 14:00), with before/after examples and a free checker.',
    rules: ['date-month-first', 'date-ordinal', 'date-abbreviated-month', 'date-numeric', 'date-weekday-comma', 'decade-apostrophe', 'decade-words', 'range-from-dash', 'range-between-dash', 'range-legal-dash', 'date-inclusive', 'date-qualifier-after', 'deadline-until', 'time-24h-leading-zero', 'time-h-notation', 'time-12h-format'],
    intro: [
      'The Commission writes dates day–month–year, with the month in full and no comma or ordinal suffix: <strong>6 June 2016</strong>, not <em>June 6th, 2016</em>. A hard (non-breaking) space keeps the day and month together.',
      'Year ranges take words after <em>from</em> and <em>between</em> (<strong>from 2015 to 2020</strong>, <strong>between 2015 and 2020</strong>); decades take no apostrophe (<strong>the 1990s</strong>). Times use the 24-hour clock with a colon and a leading zero: <strong>09:30</strong>, <strong>14:00</strong>, never <em>14h00</em>.',
    ],
    examples: [
      { before: 'The meeting on June 6th, 2016 was postponed.' },
      { before: 'Applications open on Wednesday, 15 May 2026 at 9:30.' },
      { before: 'The call closes at 17h00 on 03/04/2026.' },
      { before: 'Funding was stable between 2015-2020 but fell in the 1990’s.' },
    ],
  },
  {
    slug: 'numbers',
    title: 'EU style guide numbers: thousands separator, decimal point and per cent',
    h1: 'Numbers in EU English: 15 000, 2.5 and 25%',
    description: 'EU English groups thousands with a hard space (15 000), uses a decimal point (2.5), writes 25% closed up (25 % in legal acts) and never ‘mio’ or ‘bln’. Examples from the Commission’s English Style Guide.',
    rules: ['number-mixed-words', 'number-abbrev-million', 'number-k-money', 'money-m-bn-spacing', 'thousands-comma', 'thousands-point', 'thousands-plain-space', 'decimal-comma', 'percent-space', 'percent-legal-space', 'percent-word-with-figure', 'sentence-starts-with-figure', 'small-number-time-unit', 'degree-celsius'],
    intro: [
      'In Commission documents and legal acts, thousands are separated by a <strong>hard space</strong>: <strong>15 000</strong>, not <em>15,000</em> (the comma is accepted only on the web, in press releases and graphics). The decimal separator is the point: <strong>2.5</strong>, never <em>2,5</em>.',
      'The per cent sign is closed up to the figure (<strong>25%</strong>), except in legal acts, where a hard space goes before it (<strong>25 %</strong>). Million and billion are never <em>mio</em>, <em>mln</em> or <em>bln</em>.',
    ],
    examples: [
      { before: 'The budget is 2,5 million and 15,000 applicants applied.' },
      { before: 'Unemployment fell to 6.2 percent and the fund holds 3 mio.' },
      { before: 'The rate shall be 25% of the eligible costs.', mode: 'legal' },
      { before: 'The temperature reached 25°C.' },
    ],
  },
  {
    slug: 'currency-euro',
    title: 'EUR 500 or €500? Euro and currency format in EU texts',
    h1: 'Currencies in EU English: EUR 500, €500 and ‘euro’',
    description: 'Where the euro sign and the ISO code go in EU English: EUR 500 in documents and legal acts, €500 on the web; the plural of euro is euro. Before/after examples and a free checker.',
    rules: ['currency-after-amount', 'currency-symbol-space', 'currency-iso-space', 'currency-symbol-not-web', 'currency-iso-on-web', 'euro-plural', 'euro-capital', 'euro-cents'],
    intro: [
      'The currency comes <strong>before</strong> the amount. In documents and legal acts use the ISO code with a hard space: <strong>EUR 500</strong>. On the web, in press releases and graphics use the symbol closed up: <strong>€500</strong>.',
      'The word <em>euro</em> is lower case and does not change in the plural: <strong>EUR 2 million</strong> or <strong>20 euro</strong>, not <em>20 Euros</em>.',
    ],
    examples: [
      { before: 'A grant of 500 EUR was paid, worth 2 million euros.' },
      { before: 'Each participant receives € 500 in travel costs.', mode: 'web' },
      { before: 'The prize is worth EUR 500.', mode: 'web' },
    ],
  },
  {
    slug: 'spelling-ise-ize',
    title: 'Organise or organize? -ise vs -ize and British spelling in EU English',
    h1: 'Spelling in EU English: -ise, -yse and British forms',
    description: 'The Commission’s English Style Guide uses -ise (organise, organisation), -yse (analyse) and British spelling (colour, behaviour, labour), with exceptions for the names of international organisations.',
    rules: ['spelling-ize', 'spelling-yze', 'spelling-us', 'spelling-french', 'plural-fora', 'judgment-legal'],
    intro: [
      'EU English uses the <strong>-ise</strong> spelling (<strong>organise</strong>, <strong>organisation</strong>, <strong>recognise</strong>) and only <strong>-yse</strong> for analyse and paralyse. Spelling is Irish/British: <strong>colour</strong>, <strong>behaviour</strong>, <strong>labour</strong>.',
      'The exception is the official name of a non-EU body that spells itself with -z- (World Health Organization). Watch French interference (<em>environnement</em>, <em>exemple</em>) in translated texts.',
    ],
    examples: [
      { before: 'We will organize a workshop to analyze labor market behavior.' },
      { before: 'Several fora discussed the recommandations on the environnement.' },
    ],
  },
  {
    slug: 'member-states-order',
    title: 'Member States order and country names in EU documents (protocol order, Czechia, Türkiye)',
    h1: 'Member States: protocol order, capitals and country names',
    description: 'How EU texts list the Member States (protocol order or English alphabetical order), capitalise ‘Member States’, and name countries (Czechia, Türkiye, North Macedonia) and codes (EL for Greece).',
    rules: ['member-states-order', 'member-states-capital', 'country-name', 'country-code-greece'],
    intro: [
      'Lists of Member States follow <strong>protocol order</strong> (alphabetical order of each country’s name in its own language: Belgium, Bulgaria, Czechia, Denmark, Germany, Estonia, Ireland, Greece, Spain, France…) or English alphabetical order, consistently.',
      '<strong>Member State(s)</strong> takes capitals when it means the EU Member States. Use current short names from the Country Compendium (<strong>Czechia</strong>, <strong>Türkiye</strong>, <strong>North Macedonia</strong>) and the EU code <strong>EL</strong> for Greece.',
    ],
    examples: [
      { before: 'Germany, France, Belgium and Italy signed the declaration.', after: 'Belgium, Germany, France and Italy signed the declaration.' },
      { before: 'The member states agreed with the Czech Republic and Turkey.' },
      { before: 'Data for BE, DE, GR and FR are provisional.' },
    ],
  },
  {
    slug: 'quotation-marks',
    title: 'Quotation marks and punctuation in EU English: single curly quotes, so-called',
    h1: 'Quotation marks and punctuation in EU English',
    description: 'EU English uses single curly quotation marks (‘…’), double only for a quote within a quote, no space before ? ! ; : and no quotation marks after ‘so-called’. Examples and a free checker.',
    rules: ['quotes-straight-double', 'quotes-straight-single', 'quotes-double-outer', 'apostrophe-straight', 'so-called-quotes', 'so-called-hyphen', 'space-before-punctuation'],
    intro: [
      'Quotations take <strong>single curly quotation marks</strong>: <strong>‘…’</strong>. Double marks (“…”) are only for a quotation inside a quotation. Straight quotes (" and \') come from typing and should be replaced.',
      'English puts <strong>no space</strong> before ? ! ; and : (a common slip in texts translated from French). After <em>so-called</em>, the term takes no quotation marks.',
    ],
    examples: [
      { before: 'The Commissioner said "this is final" and left.' },
      { before: 'The so called "experts" disagreed ; why ?' },
      { before: 'The report calls it “an urgent priority”.' },
    ],
  },
  {
    slug: 'abbreviations',
    title: 'e.g., i.e., Mr and acronyms in EU style: abbreviation rules of the English Style Guide',
    h1: 'Abbreviations in EU English: e.g., i.e., Mr, EU, Eurostat',
    description: 'EU English writes e.g. and i.e. without a following comma, Mr and Dr without a point, initialisms without points (EU, UN) and long acronyms with an initial capital only (Eurostat, Frontex).',
    rules: ['eg-ie-form', 'eg-ie-comma', 'contraction-point', 'initialism-points', 'acronym-case'],
    intro: [
      '<strong>e.g.</strong> and <strong>i.e.</strong> take two points, are never capitalised and take <strong>no comma</strong> after them. Contractions (<strong>Mr</strong>, <strong>Mrs</strong>, <strong>Dr</strong>) take no point, nor do initialisms (<strong>EU</strong>, <strong>UN</strong>, <strong>US</strong>).',
      'Acronyms of six letters or more that are pronounced as words take an initial capital only: <strong>Eurostat</strong>, <strong>Frontex</strong>, <strong>Interreg</strong>.',
    ],
    examples: [
      { before: 'Some Member States, e.g., France, objected.' },
      { before: 'Mr. Smith of the U.N. met staff from EUROSTAT and FRONTEX.' },
    ],
  },
  {
    slug: 'organisation-names',
    title: 'World Health Organization or Organisation? Names of international organisations in EU texts',
    h1: 'Names of international organisations in EU English',
    description: 'International organisations keep their own spelling in EU texts (Annex 1 of the English Style Guide): World Health Organization with -z-, Organisation for Economic Co-operation and Development with -s-.',
    rules: ['annex1-org-name'],
    intro: [
      'EU English spells <em>organisation</em> with -s-, but an international organisation’s <strong>official name keeps its own spelling</strong> (Annex 1 of the English Style Guide): <strong>World Health Organization</strong>, <strong>International Labour Organization</strong>, but <strong>Organisation for Economic Co-operation and Development</strong>.',
    ],
    examples: [
      { before: 'The World Health Organisation and the Organization for Economic Co-operation and Development met.' },
    ],
  },
  {
    slug: 'inclusive-language',
    title: 'Gender-neutral and inclusive language in EU English (chair, staff, human-made)',
    h1: 'Inclusive language in EU English',
    description: 'The Commission’s English Style Guide prefers gender-neutral words: chair rather than chairman, staff or workforce rather than manpower, human-made rather than man-made.',
    rules: ['inclusive-language'],
    intro: [
      'The English Style Guide asks for <strong>gender-neutral wording</strong> where it reads naturally: <strong>chair</strong> or <strong>chairperson</strong> for <em>chairman</em>, <strong>staff</strong> or <strong>workforce</strong> for <em>manpower</em>, <strong>human-made</strong> for <em>man-made</em>. The checker flags these as tips: the author decides.',
    ],
    examples: [
      { before: 'The chairman thanked the manpower of the agency.', after: 'The chair thanked the staff of the agency.' },
    ],
  },
];
