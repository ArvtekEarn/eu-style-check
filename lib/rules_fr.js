// Règles du Code de rédaction interinstitutionnel (Office des publications de l'UE), partie française.
// Source: édition PDF mise à jour le 4.12.2026 (https://style-guide.europa.eu/fr, «Télécharger le PDF»), points cités
// dans chaque règle; © Union européenne, reproduction autorisée moyennant mention de la source. Libellés: notre paraphrase.
//
// Même format que lib/rules.js (règle regex ou règle `run`), plus `url`: la page du point dans le Code en ligne.
// Modes: 'standard' (documents, rapports, études), 'legal' (actes juridiques, Journal officiel), 'web' (web, communiqués
// de presse, vulgarisation, graphiques: le symbole € y est admis, point 7.3.3).
//
// NB (point 6.4, «résultat d'un accord interinstitutionnel»): dans les textes des institutions, PAS d'espace avant ; : ! ?
// ni à l'intérieur des guillemets «xx». C'est l'inverse de la typographie française nationale (et des correcteurs
// généralistes, Antidote, Grammalecte, LanguageTool), d'où l'utilité d'un contrôle propre au Code.

export const NBSP = '\u00A0';
const ALL = ['standard', 'legal', 'web'];
const NOT_WEB = ['standard', 'legal'];
const SP = '[ \\u00A0\\u202F\\u2009]'; // espace normale, insécable, fine insécable, fine
const L = '\\p{L}';

const TOPIC = 'https://style-guide.europa.eu/fr/content/-/isg/topic?identifier=';
export const CODE_URL = {
  '1.2.2': TOPIC + '1.2.2-numbering-of-acts',
  '4.2.3': TOPIC + '4.2.3-text-preparation',
  '6.4': TOPIC + '6.4-word-processor-punctuation-marks-spacing',
  '6.5': TOPIC + '6.5-punctuation-in-figures',
  '7.1.1': TOPIC + '7.1.1-designations-and-abbreviations',
  '7.1.2': TOPIC + '7.1.2-country-listing-order',
  '7.3.1': TOPIC + '7.3.1-the-euro-and-the-cent',
  '7.3.3': TOPIC + '7.3.3-rules-for-expressing-monetary-units',
  '10.1.2': TOPIC + '10.1.2-full-stop',
  '10.1.4': TOPIC + '10.1.4-colon',
  '10.1.9': TOPIC + '10.1.9-ellipsis',
  '10.2.1': TOPIC + '10.2.1-nouns',
  '10.4.1': TOPIC + '10.4.1-numbers-in-arabic-numerals',
  '10.6': TOPIC + '10.6-initialisms-and-acronyms',
  'A3': TOPIC + 'annex-a3-abbreviations-symbols',
  'A4': TOPIC + 'annex-a4-acronyms-and-initialisms',
  'C': TOPIC + 'annex-c-miscellaneous',
};
export const codeUrl = (point) => CODE_URL[String(point).split(/[ ,]/)[0]] || 'https://style-guide.europa.eu/fr';

export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_RE = '(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)';
const jour = (d) => (+d === 1 ? '1er' : String(+d));
const dateLongue = (d, m, y) => `${jour(d)} ${MOIS[m]} ${y}`;

// États membres: ordre protocolaire (point 7.1.2: ordre alphabétique des noms dans la langue d'origine), noms courts français (7.1.1).
export const PROTOCOLE_FR = ['Belgique', 'Bulgarie', 'Tchéquie', 'Danemark', 'Allemagne', 'Estonie', 'Irlande', 'Grèce', 'Espagne', 'France', 'Croatie', 'Italie', 'Chypre', 'Lettonie', 'Lituanie', 'Luxembourg', 'Hongrie', 'Malte', 'Pays-Bas', 'Autriche', 'Pologne', 'Portugal', 'Roumanie', 'Slovénie', 'Slovaquie', 'Finlande', 'Suède'];
const CODES = ['BE', 'BG', 'CZ', 'DK', 'DE', 'EE', 'IE', 'EL', 'ES', 'FR', 'HR', 'IT', 'CY', 'LV', 'LT', 'LU', 'HU', 'MT', 'NL', 'AT', 'PL', 'PT', 'RO', 'SI', 'SK', 'FI', 'SE'];

// Sigles de six lettres et plus: capitale initiale puis minuscules (point 10.6, annexe A4).
const SIGLES_LONGS = { UNESCO: 'Unesco', CNUCED: 'Cnuced', UNICEF: 'Unicef', EUROSTAT: 'Eurostat', EUROPOL: 'Europol', EUROJUST: 'Eurojust',
  FRONTEX: 'Frontex', CEDEFOP: 'Cedefop', COREPER: 'Coreper', BENELUX: 'Benelux', INTERREG: 'Interreg', ERASMUS: 'Erasmus',
  MERCOSUR: 'Mercosur', EUROCONTROL: 'Eurocontrol', EURATOM: 'Euratom' };

const SIGLES_CONNUS = new Set(['UE', 'CE', 'CEE', 'BCE', 'BEI', 'ONU', 'OTAN', 'OCDE', 'OMC', 'FMI', 'PME', 'TVA', 'PAC', 'CJUE', 'CESE', 'JO', 'USA', 'EU']);

// Institutions et organes: majuscule au premier nom seulement (point 10.2.1, majuscule a), b) et g)).
const INSTITUTIONS = ['Union européenne', 'Commission européenne', 'Parlement européen', 'Conseil européen', 'Conseil de l’Union européenne',
  'Cour de justice de l’Union européenne', 'Cour des comptes européenne', 'Banque centrale européenne', 'Banque européenne d’investissement',
  'Comité économique et social européen', 'Comité européen des régions', 'Médiateur européen', 'Office des publications', 'Fonds social européen',
  'Fonds européen de développement régional', 'Union économique et monétaire'];

// Anglicismes et tournures à éviter (annexe C), [regex, remplacement, message].
const ANGLICISMES = [
  [/(?<!\p{L})joint[- ]ventures?(?!\p{L})/giu, 'coentreprise', '«joint venture»: anglicisme; écrire «coentreprise» (ou «entreprise commune»).'],
  [/(?<!\p{L})know[- ]how(?!\p{L})/giu, 'savoir-faire', '«know-how»: anglicisme; écrire «savoir-faire».'],
  [/(?<!\p{L})leasing(?!\p{L})/giu, 'crédit-bail', '«leasing»: anglicisme; écrire «crédit-bail».'],
  [/(?<!\p{L})lobby(?!\p{L})/giu, 'groupe de pression', '«lobby»: anglicisme; écrire «groupe de pression».'],
  [/(?<!\p{L})lobbies(?!\p{L})/giu, 'groupes de pression', '«lobby»: anglicisme; écrire «groupe de pression».'],
  [/(?<!\p{L})ombudsman(?!\p{L})/giu, 'médiateur', '«ombudsman»: anglicisme; écrire «médiateur».'],
  [/(?<!\p{L})netting(?!\p{L})/giu, 'compensation des créances internes', '«netting»: anglicisme; écrire «compensation des créances internes» ou «compensation monétaire de groupe».'],
  [/(?<!\p{L})e-?mails?(?!\p{L})/giu, 'courrier électronique', '«e-mail»: à éviter; «courrier électronique» dans le texte, «Courriel:» devant une adresse.'],
  [/(?<!\p{L})agri-?monétaire(s?)(?!\p{L})/giu, 'agromonétaire', 'Écrire «agromonétaire».'],
  [/(?<!\p{L})HIV(?!\p{L})/gu, 'VIH', '«HIV» est la forme anglaise: écrire «VIH».'],
];
const TOURNURES = [
  [/(?<!\p{L})sur base d(e |u |es |’|')/giu, (m) => `sur la base d${m[1]}`, '«sur base de» est erroné: écrire «sur la base de».'],
  [/(?<!(?:donn|fai|fais|fer|ferai)\p{L}*\s(?:pas\s|plus\s|jamais\s|toujours\s)?)(?<!\p{L})(S|s)uite (à|aux|au) /gu, (m) => `${m[1] === 'S' ? 'À' : 'à'} la suite ${m[2] === 'à' ? 'de ' : m[2] === 'au' ? 'du ' : 'des '}`, '«suite à» ne s’emploie que dans la langue commerciale: «à la suite de», «comme suite à», «par suite de».'],
  [/(?<!\p{L})appels? à offres(?!\p{L})/giu, (m) => m[0].replace(/à offres/i, 'd’offres'), 'Écrire «appel d’offres», et non «appel à offres».'],
  [/(?<!\p{L})ci-avant(?!\p{L})/giu, () => 'ci-dessus', 'Ne pas utiliser «ci-avant»: écrire «ci-dessus».'],
  [/(?<!\p{L})comme par exemple(?!\p{L})/giu, () => 'par exemple', '«comme par exemple» est un pléonasme: «par exemple» ou «tel que».'],
  [/(?<!\p{L})en seconde lecture(?!\p{L})/giu, () => 'en deuxième lecture', 'Pour le Parlement européen: «en deuxième lecture».'],
  [/(?<!\p{L})chefs d[’']État et de gouvernement(?!\p{L})/gu, () => 'chefs d’État ou de gouvernement', 'Écrire «les chefs d’État ou de gouvernement» (et non «et de gouvernement»).'],
  [/(?<!\p{L})présidence de l[’']Union européenne(?!\p{L})/gu, () => 'présidence du Conseil de l’Union européenne', '«présidence de l’Union européenne» est une erreur juridique: «présidence du Conseil (de l’Union européenne)» ou «présidence du Conseil européen».'],
  [/(?<!\p{L})(est|sont|reste|restent|demeure|demeurent) d[’']application(?=\s*[.;,)]|$)/gmu, (m) => ({ est: 's’applique', sont: 's’appliquent', reste: 'reste applicable', restent: 'restent applicables', demeure: 'demeure applicable', demeurent: 'demeurent applicables' }[m[1]]), '«être d’application» employé de manière absolue est à bannir: «s’applique», «reste applicable».'],
  [/(?<!\p{L})Communauté d[’']États indépendants(?!\p{L})/gu, () => 'Communauté des États indépendants', 'Écrire «Communauté des États indépendants».'],
  [/(?<!\p{L})l[’']année ([2-9]0)(?!\d)/giu, (m) => `l’année 19${m[1]}`, 'Écrire «l’année 1980» (et non «l’année 80»); «les années 80» reste admis.'],
  [/(?<!\p{L})(experts?|groupes?|comités?|réunions?|conférences?) de haut niveau(?!\p{L})/giu, (m) => `${m[1]} à haut niveau`, 'Écrire «groupe, comité… d’experts à haut niveau» (et non «de haut niveau»), sauf dans un nom officiel.', 'info'],
];

const NOMS_PAYS = [
  [/(?<!\p{L})(de la |en |la )?Hollande(?!\p{L})/gu, (m) => `${m[1] === 'en ' ? 'aux ' : m[1] === 'de la ' ? 'des ' : m[1] ? 'les ' : ''}Pays-Bas`, 'Utiliser «Pays-Bas», et non «Hollande» (deux provinces seulement).'],
  [/(?<!\p{L})République d[’']Irlande(?!\p{L})/gu, () => 'Irlande', 'Ne pas utiliser «République d’Irlande»: le nom officiel est «Irlande».'],
  [/(?<!\p{L})(?:ancienne |ex-)?République yougoslave de Macédoine(?!\p{L})|(?<!\p{L})ARYM(?!\p{L})/gu, () => 'Macédoine du Nord', 'Nom actuel: «Macédoine du Nord» (officiel: «République de Macédoine du Nord»).'],
  [/(?<!\p{L})Confédération helvétique(?!\p{L})/gu, () => 'Confédération suisse', 'Écrire «Confédération suisse», et non «helvétique».'],
];

// Fonctions suivies ou non d'un nom: minuscule (point 10.2.1, minuscule b).
const FONCTIONS = '(Président|Présidente|Vice-président|Vice-présidente|Directeur général|Directeur Général|Directrice générale|Directeur|Directrice|Secrétaire général|Secrétaire générale|Ministre|Commissaire|Chef d[’\']unité|Haut représentant)';
// Types d'actes: minuscule (point 10.2.1, minuscule c).
const ACTES = '(Règlement|Directive|Décision|Recommandation|Communication|Traité|Avis|Budget|Statut)'; // pas «Charte»: le JO écrit «la Charte»
const both = (w) => `[${w[0]}${w[0].toUpperCase()}]${w.slice(1)}`;
const DETERMINANTS = `(?:${'le|la|les|du|des|au|aux|ce|cet|cette|ces|ledit|ladite|lesdits|lesdites|présent|présente|même|nouveau|nouvelle|proposition de|projet de'.split('|').map(both).join('|')})`;
const DET_FONCTION = `(?:${'le|la|du|au|les|des|aux|un|une|nouveau|nouvelle|ancien|ancienne'.split('|').map(both).join('|')})`;

const isInside = (text, i, open, close) => {
  const para = text.lastIndexOf('\n', i) + 1;
  const before = text.slice(para, i);
  return before.split(open).length - 1 > before.split(close).length - 1;
};

function parseNombre(s) { return parseFloat(s.replace(/[ \u00A0\u202F ]/g, '').replace(',', '.')); }
const groupe = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

const SEP_LISTE = /^(?:,\s*|\s+(?:et|ou)\s+)(?:(?:la|le|les|l[’'])\s*)?$/;
const ETATS_RE = new RegExp(`(?<!\\p{L})(?:${PROTOCOLE_FR.join('|')})(?![\\p{L}-])`, 'gu');
function listesEtats(text) {
  const out = [];
  ETATS_RE.lastIndex = 0;
  let m, run = [];
  const flush = () => {
    if (run.length >= 3) {
      const idx = run.map((r) => PROTOCOLE_FR.indexOf(r.name));
      if (!idx.every((v, k) => k === 0 || v > idx[k - 1])) {
        const ordre = [...run].sort((a, b) => PROTOCOLE_FR.indexOf(a.name) - PROTOCOLE_FR.indexOf(b.name)).map((r) => r.name);
        out.push({ start: run[0].start, end: run[run.length - 1].end, suggestion: null,
          message: `Énumérer les États membres dans l’ordre protocolaire (noms dans la langue d’origine): ${ordre.join(', ')}.` });
      }
    }
    run = [];
  };
  while ((m = ETATS_RE.exec(text))) {
    const item = { name: m[0], start: m.index, end: m.index + m[0].length };
    if (run.length && !SEP_LISTE.test(text.slice(run[run.length - 1].end, item.start))) flush();
    run.push(item);
  }
  flush();
  return out;
}

const fromList = (list) => (text) => {
  const out = [];
  for (const [re, rep, message, severity] of list) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      let sug = typeof rep === 'function' ? rep(m) : rep;
      if (typeof rep === 'string' && /^\p{Lu}/u.test(m[0]) && !/^\p{Lu}{2}/u.test(m[0])) sug = sug[0].toUpperCase() + sug.slice(1);
      out.push({ start: m.index, end: m.index + m[0].length, suggestion: sug, message, severity });
    }
  }
  return out;
};

const R = (o) => ({ ...o, url: codeUrl(o.point) });

export const RULES_FR = [
  // ---------- Espacement et ponctuation (6.4, 10.1, 4.2.3) ----------
  R({ id: 'fr-espace-avant-ponctuation', point: '6.4', severity: 'error', modes: ALL,
    re: new RegExp(`(?<=[${L}\\d)\\]»”"%…])${SP}+([;:!?])`, 'gu'),
    message: 'Code (convention interinstitutionnelle): pas d’espace avant ; : ! ? («xx; xx», «xx: xx»).',
    skip: (m, ctx) => m[1] === ':' && /^\/\//.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 2)),
    fix: (m) => m[1] }),
  R({ id: 'fr-guillemets-espaces', point: '6.4', severity: 'error', modes: ALL,
    re: new RegExp(`«${SP}+|${SP}+»`, 'gu'),
    message: 'Code: pas d’espace à l’intérieur des guillemets: «xx».',
    fix: (m) => m[0].trim().replace(/[\u00A0\u202F ]/g, '') }),
  R({ id: 'fr-espace-avant-virgule', point: '6.4', severity: 'error', modes: ALL,
    re: new RegExp(`(?<=[${L}\\d)»])${SP}+([,.])(?=\\s|$)`, 'gu'),
    message: 'Pas d’espace avant la virgule ni avant le point.',
    fix: (m) => m[1] }),
  R({ id: 'fr-pourcentage-espace', point: '6.4', severity: 'warning', modes: ALL,
    re: /(?<![\d,.%])(\d+(?:,\d+)?)( ?)%(?![0-9A-F]{2})/g,
    message: 'Espace insécable entre le nombre et % («30 %»).',
    severityFor: (m) => (m[2] ? 'info' : 'warning'),
    fix: (m) => `${m[1]}${NBSP}%` }),
  R({ id: 'fr-degre-espace', point: '6.4', severity: 'warning', modes: ALL,
    re: /(?<![\d,])(\d+(?:,\d+)?)(?: ?°(?: |\u00A0)?|°)([CF])(?![\p{L}])/gu,
    message: 'Espace insécable entre le nombre et °C, sans espace entre ° et C («44 °C»).',
    fix: (m) => `${m[1]}${NBSP}°${m[2]}` }),
  R({ id: 'fr-numero-signe', point: '6.4', severity: 'warning', modes: ALL,
    re: /(?<!\p{L})([nN])°(?: |\u00A0)?(?=\d)/gu,
    message: 'Dans «nº», utiliser le «º» ordinal (Alt 167 ou Alt 0186), pas le signe degré «°».',
    fix: (m) => `${m[1]}º${NBSP}` }),
  R({ id: 'fr-points-suspension', point: '10.1.9', severity: 'info', modes: ALL,
    re: /(?<!\.)\.{3,}(?!\.)|…{2,}/g,
    message: 'Les points de suspension sont toujours au nombre de trois: le caractère «…».',
    severityFor: (m) => (m[0] === '...' ? 'info' : 'error'),
    fix: () => '…' }),
  R({ id: 'fr-etc-suspension', point: 'C', severity: 'error', modes: ALL,
    re: /(?<!\p{L})etc(?:\.?\s?…|\.{2,})/gu,
    message: 'Soit «etc.», soit «…», mais pas les deux ensemble; «etc.» ne prend qu’un seul point (10.1.2).',
    fix: () => 'etc.' }),
  R({ id: 'fr-etc-virgule', point: 'C', severity: 'warning', modes: ALL,
    re: /(?<!\p{L})etc\.(?= [a-zà-ÿœ])/gu,
    message: 'Dans le corps d’une phrase, «etc.» est toujours suivi d’une virgule: «les prix, les produits, etc., ne…».',
    fix: () => 'etc.,' }),
  R({ id: 'fr-guillemets-droits', point: '4.2.3', severity: 'warning', modes: ALL,
    re: /(?<![=\w])"([^"\n]{1,300})"/g,
    message: 'Guillemets français «…» au premier niveau (guillemets anglais “…” au second niveau seulement).',
    fix: (m) => `«${m[1].trim()}»` }),
  R({ id: 'fr-guillemets-anglais', point: '4.2.3', severity: 'warning', modes: ALL,
    re: /“([^“”\n]{1,300})”/g,
    message: 'Guillemets «…» au premier niveau; “…” uniquement à l’intérieur de «…».',
    skip: (m, ctx) => isInside(ctx.text, m.index, '«', '»'),
    fix: (m) => `«${m[1].trim()}»` }),
  R({ id: 'fr-deux-points-en-effet', point: '10.1.4', severity: 'info', modes: ALL,
    re: /:\s*en effet(?!\p{L})/giu,
    message: 'Éviter le deux-points suivi de «en effet» (tour pléonastique).',
    fix: () => null }),

  // ---------- Nombres et dates (6.5, 10.4, annexe A3) ----------
  R({ id: 'fr-decimale-point', point: '6.5', severity: 'warning', modes: ALL,
    re: /(?<![\d.,\p{L}/])(\d{1,3})\.(\d{1,2})(?![\d.,/]|\.\d)(?=\s?(?:%|\p{L}|€|\s|$|[,;)]))/gu,
    message: 'La virgule sépare les unités des décimales: «2,5».',
    skip: (m, ctx) => /(?:^|\n)[ \t]*$/.test(ctx.text.slice(Math.max(0, m.index - 3), m.index)) || m.index === 0
      || /(?:points?|sections?|chapitres?|annexes?|partie|tableau|figure|graphique|version|v|unité|objectif|catégorie|NACE|NC|SH|CPV|zone|FAO|p|pp|§|ISO)\.?\s*[A-Z]?(?:[\d.]+(?:,| et| ou| à)?\s*)*$/i.test(ctx.text.slice(Math.max(0, m.index - 40), m.index))
      || /^\s?(?:\d|[A-Z]\b)/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 2)) && /\.\s?$/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 1)),
    fix: (m) => `${m[1]},${m[2]}` }),
  R({ id: 'fr-milliers-point', point: '6.5', severity: 'error', modes: ALL,
    re: /(?<![\d.,])(\d{1,3}(?:\.\d{3})+)(?![\d]|[.,]\d)/g,
    message: 'Les milliers se séparent par une espace (insécable), jamais par un point: «14 540».',
    skip: (m, ctx) => /(?:points?|version|v|ISBN|ISSN|CPV|NC|SH|§)\.?\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 10), m.index)) || /^\d{1,3}\.\d{3}$/.test(m[1]) && !/^\s?(?:EUR|euros?|€|habitants|personnes|emplois|tonnes|t\b|km|participants|entreprises|projets|demandes)/.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 14)),
    fix: (m) => m[1].replace(/\./g, NBSP) }),
  R({ id: 'fr-milliers-virgule', point: '6.5', severity: 'error', modes: ALL,
    re: /(?<![\d.,])(\d{1,3}(?:,\d{3}){2,})(?![\d,])/g,
    message: 'La virgule est réservée aux décimales: séparer les milliers par une espace insécable («1 000 000»).',
    fix: (m) => m[1].replace(/,/g, NBSP) }),
  R({ id: 'fr-milliers-espace', point: '10.4.1', severity: 'info', modes: ALL,
    re: /(?<![\d.,])[1-9]\d{0,2}(?: \d{3})+(?![\d])/g,
    message: 'L’espace entre les tranches de trois chiffres doit être protégée (insécable).',
    fix: (m) => m[0].replace(/ /g, NBSP) }),
  R({ id: 'fr-annees-abregees', point: '10.4.1', severity: 'error', modes: ALL,
    re: /(?<![\d/(])((?:19|20)(\d{2}))([-–/])(\d{2})(?![\d/])/g,
    message: 'Écrire les années en entier: «1960-1970», «la campagne 1980/1981» (et non «1960-70», «1980/81»).',
    skip: (m, ctx) => +m[4] <= +m[2] || (m[3] === '/' && /(?:directive|décision|règlement|recommandation|\))\s*(?:n[º°o]\s*)?$/i.test(ctx.text.slice(Math.max(0, m.index - 40), m.index))),
    fix: (m) => `${m[1]}${m[3]}${m[1].slice(0, 2)}${m[4]}` }),
  R({ id: 'fr-ordinaux', point: 'A3', severity: 'error', modes: ALL,
    re: /(?<![\p{L}\d])(\d+|[IVXLC]+)(ème|eme|éme|è|ième|ieme|ère|ere|ier|ers|ères)(?![\p{L}])/gu,
    message: 'Ordinaux abrégés: «e» (2e, XXe siècle), «er»/«re» pour premier/première (1er, 1re), en exposant.',
    skip: (m) => /^(?:ier|ers)$/.test(m[2]) && m[1] !== '1',
    fix: (m) => m[1] + (/^(?:ère|ere|ères)$/.test(m[2]) ? 're' : /^(?:ier|ers)$/.test(m[2]) ? 'er' : 'e') }),
  R({ id: 'fr-date-zero', point: '10.4.1', severity: 'error', modes: ALL,
    re: /(?<![\d.])(\d{1,2})\.(\d{1,2})\.((?:19|20)\d{2})(?!\d)/g,
    message: 'Dates en chiffres (références): sans zéro initial, «le 6.6.1944» (et non «06.06.1944»).',
    skip: (m) => !/^0/.test(m[1]) && !/^0/.test(m[2]),
    fix: (m) => `${+m[1]}.${+m[2]}.${m[3]}` }),
  R({ id: 'fr-date-chiffres', point: '10.4.1', severity: 'warning', modes: ALL,
    re: /(?<![\d/.-])(\d{1,2})([/-])(\d{1,2})\2((?:19|20)\d{2})(?![\d/-])|(?<![\d/.-])((?:19|20)\d{2})-(\d{2})-(\d{2})(?![\d-])/g,
    message: 'Dans le texte, le nom du mois s’écrit en toutes lettres («le 6 juin 2016»); la forme 6.6.2016 est réservée aux références entre parenthèses ou en note.',
    fix: (m) => {
      if (m[5]) { const mo = +m[6] - 1; return mo >= 0 && mo < 12 ? dateLongue(m[7], mo, m[5]) : null; }
      const d = +m[1], mo = +m[3] - 1;
      return mo >= 0 && mo < 12 && d >= 1 && d <= 31 ? dateLongue(d, mo, m[4]) : null;
    } }),
  R({ id: 'fr-premier-du-mois', point: 'A3', severity: 'error', modes: ALL,
    re: new RegExp(`(?<![\\d,.])1(?:${SP}|°${SP}?|e${SP})${MOIS_RE}(?![\\p{L}])`, 'giu'),
    message: 'Le premier jour du mois s’écrit «1er» (er en exposant): «1er janvier».',
    fix: (m) => `1er ${m[1].toLowerCase()}` }),
  R({ id: 'fr-mois-majuscule', point: '10.4.1', severity: 'error', modes: ALL,
    re: /(?<=\d(?:er)?[ \u00A0])(Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre)(?![\p{L}])/gu,
    message: 'Les noms de mois s’écrivent avec une minuscule: «15 juin 1986».',
    fix: (m) => m[1].toLowerCase() }),
  R({ id: 'fr-heure', point: '10.4.1', severity: 'error', modes: ALL,
    re: /(?<![\d:.,])([01]?\d|2[0-3])(?:([hH])([0-5]\d)?|:([0-5]\d))(?![\d\p{L}:])/gu,
    message: 'L’heure s’écrit «18 h 30» (h sans point, entre deux espaces fines), et non «18h30» ni «18:30».',
    skip: (m, ctx) => m[4] != null && /(?:format|ratio|échelle)\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 10), m.index)),
    fix: (m) => `${+m[1]}${NBSP}h${(m[3] || m[4]) ? NBSP + (m[3] || m[4]) : ''}` }),
  R({ id: 'fr-article-premier', point: 'A3', severity: 'warning', modes: NOT_WEB,
    re: /(?<!\p{L})(article) 1(?![\d\p{L}.,]|,\d|\.\d)/gu,
    message: 'En référence, «article 1er» («Article premier» en titre; les accords internationaux font exception).',
    fix: (m) => `${m[1]} 1er` }),
  R({ id: 'fr-alinea-numero', point: 'C', severity: 'warning', modes: ALL,
    re: /(?<!\p{L})alinéa ([1-9]|10)(?![\d\p{L}])/gu,
    message: 'Écrire «premier alinéa», «deuxième alinéa», etc. (et non «alinéa 1», «alinéa 2»).',
    fix: (m) => `${['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième'][+m[1] - 1]} alinéa` }),
  R({ id: 'fr-amendement-numero', point: 'C', severity: 'warning', modes: ALL,
    re: /(?<!\p{L})(amendements?) n[º°o]s?\.?[ \u00A0](?=\d)/gu,
    message: 'Écrire «amendement 1» (et non «amendement nº 1»).',
    fix: (m) => `${m[1]} ` }),

  // ---------- Monnaies (7.3) ----------
  R({ id: 'fr-monnaie-avant-montant', point: '7.3.3', severity: 'error', modes: ALL,
    re: /(?<![\p{L}])(EUR|€|USD|GBP|CHF)[ \u00A0]?(\d(?:\d|[ \u00A0.](?=\d{3}(?!\d)))*(?:,\d+)?)(?![\d,])/gu,
    message: 'En français, le code ISO ou le symbole se place après le montant, séparé par une espace: «30 EUR», «30 €».',
    skip: (m, ctx) => /^(?:EUR|USD|GBP|CHF)$/.test(m[1]) && /\(?(?:en|in)\s*$/i.test(ctx.text.slice(Math.max(0, m.index - 4), m.index)),
    fix: (m) => `${m[2].trim().replace(/[ .]/g, NBSP)}${NBSP}${m[1]}` }),
  R({ id: 'fr-monnaie-espace', point: '7.3.3', severity: 'error', modes: ALL,
    re: /(?<![\d,.])(\d+(?:,\d+)?)(EUR|€|USD|CHF|GBP)(?![\p{L}])/gu,
    message: 'Une espace (insécable) entre le montant et le code ou le symbole: «30 EUR».',
    fix: (m) => `${m[1]}${NBSP}${m[2]}` }),
  R({ id: 'fr-symbole-euro', point: '7.3.3', severity: 'warning', modes: NOT_WEB,
    re: /(\d)[ \u00A0\u202F]€/g,
    message: 'Le symbole € est réservé aux graphiques, à la vulgarisation et aux communiqués de presse; dans les documents et les actes, «EUR».',
    fix: (m) => `${m[1]}${NBSP}EUR` }),
  R({ id: 'fr-abreviations-monnaie', point: 'A3', severity: 'error', modes: ALL,
    re: /(?<![\p{L}])(MEUR|Meuros?|M€|MECU|Mécus?|Md€|Mds?€|Mrd€|KEUR|kEUR|K€|k€)(?![\p{L}])/gu,
    message: 'Abréviations à proscrire (MEUR, Meuro, M€, MECU, k€): écrire «Mio EUR», «Mrd EUR» ou le nombre en entier.',
    fix: (m) => (/^M(?!d|rd)/.test(m[1]) ? 'Mio EUR' : /^(Md|Mrd)/.test(m[1]) ? 'Mrd EUR' : null) }),
  R({ id: 'fr-million-eur', point: '7.3.3', severity: 'error', modes: ALL,
    re: /(?<![\p{L}])(millions?|milliards?) (EUR|USD)(?![\p{L}])|(?<![\p{L}])(Mio|Mrd) (?:d[’'](EUR|USD)|(euros?))(?![\p{L}])/gu,
    message: 'Formes admises: «10 millions d’EUR», «10 millions d’euros», «10 Mio EUR»; jamais «10 millions EUR», «10 Mio euros» ni «10 Mio d’EUR».',
    fix: (m) => (m[1] ? `${m[1]} d’${m[2]}` : `${m[3]} ${m[4] || 'EUR'}`) }),
  R({ id: 'fr-euro-graphie', point: '7.3.1', severity: 'error', modes: ALL,
    re: /(\d(?:[\d \u00A0]*\d)?(?:,\d+)?)([ \u00A0])(Euros?|euro)(?![\p{L}])/gu,
    message: 'Un euro, des euros: minuscule, et «s» au pluriel («500 euros»).',
    skip: (m) => m[3] === 'euro' && parseNombre(m[1]) < 2,
    fix: (m) => `${m[1]}${m[2]}${parseNombre(m[1]) >= 2 ? 'euros' : 'euro'}` }),
  R({ id: 'fr-zone-euro', point: '7.3.1', severity: 'error', modes: ALL,
    re: /(?<![\p{L}])(?:l[’'])?(?:[Ee]urozone|[Ee]uroland)(?![\p{L}])/gu,
    message: '«zone euro» est le seul terme à utiliser (pas «eurozone» ni «euroland»).',
    fix: (m) => (/^l[’']/.test(m[0]) ? 'la zone euro' : 'zone euro') }),
  R({ id: 'fr-montant-jo-chiffres', point: '7.3.3', severity: 'warning', modes: ['legal'],
    re: /(?<![\d,])(\d+(?:,\d+)?) (millions?|milliards?) d[’'](?:EUR|euros)(?![\p{L}])/gu,
    message: 'Au Journal officiel, les montants s’écrivent tout en chiffres avec le code EUR: «1 000 000 EUR» (et non «1 million d’EUR»).',
    fix: (m) => { const v = Math.round(parseNombre(m[1]) * (/^milliard/.test(m[2]) ? 1e9 : 1e6)); return Number.isSafeInteger(v) ? `${groupe(v)}${NBSP}EUR` : null; } }),

  // ---------- États membres et pays (7.1) ----------
  R({ id: 'fr-ordre-protocolaire', point: '7.1.2', severity: 'warning', modes: ALL,
    message: 'États membres dans l’ordre protocolaire (Belgique, Bulgarie, Tchéquie, Danemark, Allemagne, …).',
    run: (text) => listesEtats(text) }),
  R({ id: 'fr-code-grece', point: '7.1.1', severity: 'warning', modes: ALL,
    message: 'Code pays: EL pour la Grèce (et non GR).',
    run: (text) => {
      const out = [];
      const re = /(?<![\p{L}])GR(?![\p{L}])/gu;
      let m;
      while ((m = re.exec(text))) {
        const around = text.slice(Math.max(0, m.index - 80), m.index + 80);
        if ((around.match(new RegExp(`(?<![\\p{L}])(?:${CODES.join('|')})(?![\\p{L}])`, 'gu')) || []).length >= 2) out.push({ start: m.index, end: m.index + 2, suggestion: 'EL' });
      }
      return out;
    } }),
  R({ id: 'fr-noms-pays', point: '7.1.1', severity: 'error', modes: ALL,
    message: 'Dénominations des pays (Pays-Bas, Irlande, Macédoine du Nord, Confédération suisse).',
    run: fromList(NOMS_PAYS) }),

  // ---------- Majuscules (10.2) ----------
  R({ id: 'fr-institution-minuscule', point: '10.2.1', severity: 'error', modes: ALL,
    message: 'Majuscule au premier nom des institutions et organes: «Commission européenne», «Union européenne».',
    run: (text) => {
      const out = [];
      for (const name of INSTITUTIONS) {
        const low = name[0].toLowerCase() + name.slice(1);
        const re = new RegExp(`(?<![\\p{L}])${low.replace(/’/g, '[’\']')}(?![\\p{L}])`, 'gu');
        let m;
        while ((m = re.exec(text))) {
          // «une union européenne des données»: nom commun (comme «union douanière», 10.2.1 g).
          if (name === 'Union européenne' && (/(?:une|cette|véritable)\s$/i.test(text.slice(Math.max(0, m.index - 10), m.index)) || /^\s(?:des|de|du|d[’'])/.test(text.slice(m.index + m[0].length, m.index + m[0].length + 4)))) continue;
          out.push({ start: m.index, end: m.index + m[0].length, suggestion: name[0] + m[0].slice(1) });
        }
      }
      return out;
    } }),
  R({ id: 'fr-majuscules-excessives', point: '10.2.1', severity: 'error', modes: ALL,
    re: /(?<![\p{L}])(Union|Commission|Parlement|Banque Centrale|Banque|Cour des Comptes|Cour de Justice|Comité Économique et Social|Conseil|Médiateur|Fonds Social) (Européenne?)(?![\p{L}])|(?<![\p{L}])(É|E)tats?(-| )Membres?(?![\p{L}])/gu,
    message: 'Seul le premier nom prend la majuscule: «Union européenne», «Banque centrale européenne», «États membres».',
    fix: (m) => (m[1] ? `${m[1].split(' ').map((w, i) => (i === 0 ? w : w.toLowerCase())).join(' ')} ${m[2].toLowerCase()}` : m[0].replace(/^E/, 'É').replace(/[- ]Membre/, ' membre')) }),
  R({ id: 'fr-etat-accent', point: '7.1.1', severity: 'warning', modes: ALL,
    re: /(?<![\p{L}])(?:[ÉE]tat(s?)-(membres?)(?![\p{L}])|Etat(s?)(?=[ -](?:membres?|Unis|de droit|d[’']|nation|providence)))/gu,
    message: 'Majuscules accentuées, sans trait d’union après «État»: «État», «États membres», «États-Unis».',
    fix: (m) => (m[2] ? `État${m[1]} ${m[2]}` : `État${m[3]}`) }),
  R({ id: 'fr-fonction-minuscule', point: '10.2.1', severity: 'warning', modes: ALL,
    re: new RegExp(`(?<=(?<![\\p{L}])${DET_FONCTION}[ \\u00A0])${FONCTIONS}(?![\\p{L}])`, 'gu'),
    message: 'Fonctions et titres avec une minuscule: «le président de la Commission», «le directeur général» (majuscule seulement en adresse directe).',
    skip: (m, ctx) => /(?:Monsieur|Madame)\s+(?:le|la)\s$/.test(ctx.text.slice(Math.max(0, m.index - 14), m.index)) || m[1] === 'Haut représentant',
    fix: (m) => m[1].toLowerCase() }),
  R({ id: 'fr-acte-minuscule', point: '10.2.1', severity: 'warning', modes: ALL,
    re: new RegExp(`(?<=(?<![\\p{L}])${DETERMINANTS}[ \\u00A0])${ACTES}(?![\\p{L}])`, 'gu'),
    message: 'Types d’actes et de documents avec une minuscule: «le règlement (UE) 2016/679», «la directive», «la communication».',
    fix: (m) => m[1].toLowerCase() }),

  // ---------- Sigles et acronymes (10.6, annexes A4, C) ----------
  R({ id: 'fr-sigle-points', point: '10.6', severity: 'warning', modes: ALL,
    re: /(?<![\p{L}.])((?:[A-Z]\.){2,})(?![\p{L}])/gu,
    message: 'Sigles et acronymes sans points: «UE», «BCE», «ONU».',
    // S.M., S.E. (A3) et s.o., n.d., p.m. écrits en capitales dans les tableaux; initiales de prénoms suivies d'un nom.
    skip: (m, ctx) => /^(?:S\.M\.|S\.E\.|S\.O\.|N\.D\.|P\.M\.)$/.test(m[1])
      || (!SIGLES_CONNUS.has(m[1].replace(/\./g, '')) && /^[ \u00A0]\p{Lu}/u.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 2))),
    fix: (m) => m[1].replace(/\./g, '') }),
  R({ id: 'fr-sigle-long', point: '10.6', severity: 'warning', modes: ALL,
    re: new RegExp(`(?<![\\p{L}])(${Object.keys(SIGLES_LONGS).join('|')})(?![\\p{L}])`, 'gu'),
    message: 'Sigles de six lettres et plus: capitale initiale puis minuscules («Unesco», «Eurostat», «Frontex»).',
    // Titre en capitales: le mot voisin est lui aussi tout en capitales.
    skip: (m, ctx) => /\p{Lu}{3,}[ \u00A0]$/u.test(ctx.text.slice(Math.max(0, m.index - 20), m.index)) || /^[ \u00A0]\p{Lu}{3,}/u.test(ctx.text.slice(m.index + m[0].length, m.index + m[0].length + 20)),
    fix: (m) => SIGLES_LONGS[m[1]] }),
  R({ id: 'fr-sigle-sans-article', point: 'C', severity: 'info', modes: ALL,
    re: /(?<![\p{L}])(?:(l)[’']|(de) l[’']|(à) l[’'])(Eurostat|Europol|Eurocontrol)(?![\p{L}])/gu,
    message: '«Eurostat», «Europol», «Eurocontrol»: sans article défini («Eurostat a décidé», «d’Eurostat»).',
    fix: (m) => (m[2] ? `d’${m[4]}` : m[3] ? `à ${m[4]}` : m[4]) }),

  // ---------- Usages (annexe C) et numérotation des actes (1.2.2) ----------
  R({ id: 'fr-anglicismes', point: 'C', severity: 'warning', modes: ALL,
    message: 'Anglicismes à éviter (annexe C).',
    run: fromList(ANGLICISMES) }),
  R({ id: 'fr-tournures', point: 'C', severity: 'warning', modes: ALL,
    message: 'Tournures fautives ou déconseillées (annexe C).',
    run: fromList(TOURNURES) }),
  R({ id: 'fr-numero-acte', point: '1.2.2', severity: 'error', modes: ALL,
    re: /\((UE|UE, Euratom|Euratom|PESC)\)\s*n[º°o]\.?[ \u00A0]?((?:201[5-9]|20[2-9]\d)\/\d+)(?!\d)/g,
    message: 'Depuis 2015, l’année précède le numéro d’ordre et «nº» n’est pas utilisé: «règlement (UE) 2016/679».',
    fix: (m) => `(${m[1]}) ${m[2]}` }),
];
