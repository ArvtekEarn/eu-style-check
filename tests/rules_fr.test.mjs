// French mode (Code de rédaction interinstitutionnel): one positive and one negative case per rule, plus the language guard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, applyFixes } from '../lib/check.js';
import { RULES_FR, CODE_URL } from '../lib/rules_fr.js';
import { RULES } from '../lib/rules.js';

const fr = (text, mode = 'standard') => check(text, { lang: 'fr', mode });
const hit = (text, rule, mode) => fr(text, mode).filter((f) => f.rule === rule);
const nb = (s) => s.replace(/⍽/g, ' ');

// [text, rule, expected suggestion (⍽ = hard space; null = no automatic fix), mode?]
const POSITIVE = [
  ['Elle prévoit ceci : une aide.', 'fr-espace-avant-ponctuation', ':'],
  ['Est-ce possible ? Oui.', 'fr-espace-avant-ponctuation', '?'],
  ['Il a dit « oui » hier.', 'fr-guillemets-espaces', '«'],
  ['Les pays tiers , au moyen de leur politique.', 'fr-espace-avant-virgule', ','],
  ['Ce montant équivaut à 30% de la production.', 'fr-pourcentage-espace', '30⍽%'],
  ['La température a atteint 44°C hier.', 'fr-degre-espace', '44⍽°C'],
  ['Objectif stratégique n° 1: une Europe plus compétitive.', 'fr-numero-signe', 'nº⍽'],
  ['Il demanda des draps.... puis partit.', 'fr-points-suspension', '…'],
  ['Les hommes, les poissons, etc... sont des êtres vivants.', 'fr-etc-suspension', 'etc.'],
  ['Les prix, les produits, etc. ne seront plus coordonnés.', 'fr-etc-virgule', 'etc.,'],
  ['Le principe du "pollueur-payeur" s’applique.', 'fr-guillemets-droits', '«pollueur-payeur»'],
  ['Le principe du “pollueur-payeur” s’applique.', 'fr-guillemets-anglais', '«pollueur-payeur»'],
  ['La mesure est utile: en effet, elle réduit les coûts.', 'fr-deux-points-en-effet', null],
  ['Le taux est de 2.5 points.', 'fr-decimale-point', '2,5'],
  ['Une somme de 1.500.000 a été versée.', 'fr-milliers-point', '1⍽500⍽000'],
  ['Une somme de 14.540 EUR a été versée.', 'fr-milliers-point', '14⍽540'],
  ['Une somme de 1,000,000 a été versée.', 'fr-milliers-virgule', '1⍽000⍽000'],
  ['Ce pays compte 50 376 200 habitants.', 'fr-milliers-espace', '50⍽376⍽200'],
  ['La décennie 1960-70 fut prospère.', 'fr-annees-abregees', '1960-1970'],
  ['La campagne 1980/81 est close.', 'fr-annees-abregees', '1980/1981'],
  ['Le XXème siècle et la 2ème session.', 'fr-ordinaux', 'XXe'],
  ['La 1ère session commence.', 'fr-ordinaux', '1re'],
  ['(Moniteur belge du 06.06.1989)', 'fr-date-zero', '6.6.1989'],
  ['La réunion du 15/06/2026 est reportée.', 'fr-date-chiffres', '15 juin 2026'],
  ['La réunion du 2026-07-01 est reportée.', 'fr-date-chiffres', '1er juillet 2026'],
  ['Le délai court à partir du 1 juillet 2021.', 'fr-premier-du-mois', '1er juillet'],
  ['Le délai court à partir du 15 Juillet 2021.', 'fr-mois-majuscule', 'juillet'],
  ['La séance reprend à 18h30 précises.', 'fr-heure', '18⍽h⍽30'],
  ['La séance reprend à 14:00 précises.', 'fr-heure', '14⍽h⍽00'],
  ['Conformément à l’article 1 du présent règlement.', 'fr-article-premier', 'article 1er'],
  ['Comme prévu à l’article 5, alinéa 2, du règlement.', 'fr-alinea-numero', 'deuxième alinéa'],
  ['Le Parlement a adopté l’amendement nº 12 du rapport.', 'fr-amendement-numero', 'amendement '],
  ['Le budget requis s’élève à EUR 12 500 au total.', 'fr-monnaie-avant-montant', '12⍽500⍽EUR'],
  ['Le prix est de €30 par personne.', 'fr-monnaie-avant-montant', '30⍽€', 'web'],
  ['Une différence de 1550EUR a été constatée.', 'fr-monnaie-espace', '1550⍽EUR'],
  ['Une différence de 1 550 € a été constatée.', 'fr-symbole-euro', '0⍽EUR'],
  ['Le budget est de 10 MEUR pour la période.', 'fr-abreviations-monnaie', 'Mio EUR'],
  ['Le budget est de 10 millions EUR pour la période.', 'fr-million-eur', 'millions d’EUR'],
  ['Le budget est de 10 Mio euros pour la période.', 'fr-million-eur', 'Mio EUR'],
  ['Une recette de 300 Euros a été perçue.', 'fr-euro-graphie', '300 euros'],
  ['Une recette de 300 euro a été perçue.', 'fr-euro-graphie', '300 euros'],
  ['Les pays de l’eurozone sont concernés.', 'fr-zone-euro', 'la zone euro'],
  ['Un montant de 100 millions d’EUR est affecté au programme.', 'fr-montant-jo-chiffres', '100⍽000⍽000⍽EUR', 'legal'],
  ['Un montant de 1,5 milliard d’euros est affecté au programme.', 'fr-montant-jo-chiffres', '1⍽500⍽000⍽000⍽EUR', 'legal'],
  ['La France, la Belgique et l’Allemagne ont signé.', 'fr-ordre-protocolaire', null],
  ['Pays participants: BE, DE, GR, FR.', 'fr-code-grece', 'EL'],
  ['Les exportations de la Hollande progressent.', 'fr-noms-pays', 'des Pays-Bas'],
  ['Le président de la République d’Irlande est en visite.', 'fr-noms-pays', 'Irlande'],
  ['La commission européenne a présenté sa proposition.', 'fr-institution-minuscule', 'Commission européenne'],
  ['La Banque Centrale Européenne a relevé ses taux.', 'fr-majuscules-excessives', 'Banque centrale européenne'],
  ['Tous les États Membres sont concernés.', 'fr-majuscules-excessives', 'États membres'],
  ['Les Etats membres transmettent leurs données.', 'fr-etat-accent', 'États'],
  ['Les Etats-membres transmettent leurs données.', 'fr-etat-accent', 'États membres'],
  ['Le Directeur général a signé la note.', 'fr-fonction-minuscule', 'directeur général'],
  ['Selon la Directive 2010/31/UE, les bâtiments doivent être performants.', 'fr-acte-minuscule', 'directive'],
  ['Les institutions de l’U.E. sont concernées.', 'fr-sigle-points', 'UE'],
  ['L’UNESCO et la CNUCED coopèrent.', 'fr-sigle-long', 'Unesco'],
  ['Les données de l’Eurostat sont publiées.', 'fr-sigle-sans-article', 'Eurostat'],
  ['Les données de l’Europol sont publiées.', 'fr-sigle-sans-article', 'Europol'],
  ['Les sociétés ont créé une joint venture en 2020.', 'fr-anglicismes', 'coentreprise'],
  ['Envoyez un e-mail au secrétariat.', 'fr-anglicismes', 'courrier électronique'],
  ['La décision est prise sur base de l’avis du comité.', 'fr-tournures', 'sur la base de '],
  ['Suite à la réunion, le comité a statué.', 'fr-tournures', 'À la suite de '],
  ['Ces mesures sont d’application.', 'fr-tournures', 's’appliquent'],
  ['Le Conseil réunit les chefs d’État et de gouvernement.', 'fr-tournures', 'chefs d’État ou de gouvernement'],
  ['vu le règlement (UE) nº 2016/679 du Parlement européen', 'fr-numero-acte', '(UE) 2016/679'],
];

// Clean Code-style sentences, each guarding one rule against false positives.
const NEGATIVE = [
  ['Elle prévoit ceci: une aide. Est-ce possible? Oui!', 'fr-espace-avant-ponctuation'],
  ['Voir https://style-guide.europa.eu/fr pour le détail.', 'fr-espace-avant-ponctuation'],
  ['Il a dit «oui» hier.', 'fr-guillemets-espaces'],
  ['Les pays tiers, au moyen de leur politique.', 'fr-espace-avant-virgule'],
  ['Ce montant équivaut à 30 % de la production.', 'fr-pourcentage-espace'],
  ['La température a atteint 44 °C hier.', 'fr-degre-espace'],
  ['Objectif stratégique nº 1: une Europe plus compétitive.', 'fr-numero-signe'],
  ['Il demanda des draps, des couvertures… puis partit.', 'fr-points-suspension'],
  ['Les hommes, les poissons, etc., sont des êtres vivants.', 'fr-etc-suspension'],
  ['Les hommes, les poissons, etc., sont des êtres vivants.', 'fr-etc-virgule'],
  ['La liste comprend les prix, les produits, etc. Elle est close.', 'fr-etc-virgule'],
  ['Le principe du «pollueur-payeur» s’applique.', 'fr-guillemets-droits'],
  ['Il dit: «ci-après dénommé “comité”».', 'fr-guillemets-anglais'],
  ['La mesure est utile. En effet, elle réduit les coûts.', 'fr-deux-points-en-effet'],
  ['Le taux est de 2,5 points; voir les points 4.3 et 4.4 de l’annexe.', 'fr-decimale-point'],
  ['2.1 Une industrie compétitive', 'fr-decimale-point'],
  ['(JO L 162 du 19.6.1997, p. 1)', 'fr-decimale-point'],
  ['Une somme de 14 540 EUR a été versée le 6.6.2016.', 'fr-milliers-point'],
  ['La note de 2,5 points.', 'fr-milliers-virgule'],
  ['Ce pays compte 50 376 200 habitants.', 'fr-milliers-espace'],
  ['La décennie 1960-1970 et la campagne 1980/1981; la directive 2010/31/UE; la décision (UE, Euratom) 2017/46.', 'fr-annees-abregees'],
  ['Le XXe siècle, la 1re session et le 1er janvier.', 'fr-ordinaux'],
  ['(Moniteur belge du 13.1.1989)', 'fr-date-zero'],
  ['Bruxelles, le 29.1.2025; COM(2025) 30 final.', 'fr-date-chiffres'],
  ['Le délai court à partir du 1er juillet 2021 et dure 1 mois.', 'fr-premier-du-mois'],
  ['Le délai court à partir du 15 juillet 2021. Juillet est chaud.', 'fr-mois-majuscule'],
  ['Il est 18 h 30; le format 16:9 est retenu.', 'fr-heure'],
  ['Conformément à l’article 1er et à l’article 12 du présent règlement.', 'fr-article-premier'],
  ['Comme prévu à l’article 5, deuxième alinéa, du règlement.', 'fr-alinea-numero'],
  ['Le Parlement a adopté l’amendement 12 du rapport.', 'fr-amendement-numero'],
  ['Le budget requis s’élève à 12 500 EUR (en Mio EUR).', 'fr-monnaie-avant-montant'],
  ['Une différence de 1 550 EUR a été constatée.', 'fr-monnaie-espace'],
  ['Une différence de 1 550 € a été constatée.', 'fr-symbole-euro', 'web'],
  ['Le budget est de 10 Mio EUR, soit 15 Mrd USD.', 'fr-abreviations-monnaie'],
  ['Le budget est de 10 millions d’EUR, soit 10 millions d’euros ou 10 Mio EUR.', 'fr-million-eur'],
  ['Une recette de 300 euros et une autre de 1 euro; un montant en euros.', 'fr-euro-graphie'],
  ['Les pays de la zone euro sont concernés.', 'fr-zone-euro'],
  ['Un montant de 100 millions d’EUR est affecté au programme.', 'fr-montant-jo-chiffres', 'standard'],
  ['La Belgique, l’Allemagne et la France ont signé.', 'fr-ordre-protocolaire'],
  ['Australie, Danemark, Espagne, Japon, Suisse.', 'fr-ordre-protocolaire'],
  ['Pays participants: BE, DE, EL, FR.', 'fr-code-grece'],
  ['Les exportations des Pays-Bas et de l’Irlande progressent.', 'fr-noms-pays'],
  ['La Commission européenne propose une union européenne des données.', 'fr-institution-minuscule'],
  ['La Banque centrale européenne et les États membres.', 'fr-majuscules-excessives'],
  ['Les États membres et les États-Unis.', 'fr-etat-accent'],
  ['Monsieur le Président, le directeur général a signé.', 'fr-fonction-minuscule'],
  ['Selon la directive 2010/31/UE et la Charte des droits fondamentaux. Directive suivante.', 'fr-acte-minuscule'],
  ['S.M. la reine Sophie et J.A. Hennis-Plasschaert; les montants sont S.O.', 'fr-sigle-points'],
  ['L’Unesco et la Cnuced coopèrent; voir le CHAPITRE UNESCO.', 'fr-sigle-long'],
  ['Les données d’Eurostat sont publiées; l’Euratom a décidé.', 'fr-sigle-sans-article'],
  ['Les sociétés ont créé une coentreprise; envoyez un courrier électronique.', 'fr-anglicismes'],
  ['Le comité ne donne pas suite à la demande; il fait suite à l’avis rendu sur la base de l’accord.', 'fr-tournures'],
  ['vu le règlement (UE) 2016/679 et le règlement (UE) nº 1303/2013', 'fr-numero-acte'],
];

for (const [text, rule, want, mode] of POSITIVE) {
  test(`fr flags ${rule}: ${text}`, () => {
    const h = hit(text, rule, mode);
    assert.ok(h.length >= 1, `${rule} not found in: ${text}\n${JSON.stringify(fr(text, mode), null, 1)}`);
    if (want === null) assert.equal(h[0].suggestion, null);
    else assert.ok(h.some((f) => f.suggestion != null && f.suggestion.endsWith(nb(want))), `suggestions: ${h.map((f) => f.suggestion).join(' | ')}`);
    assert.equal(h[0].guide, 'Code');
    assert.match(h[0].url, /^https:\/\/style-guide\.europa\.eu\/fr/);
  });
}
for (const [text, rule, mode] of NEGATIVE) {
  test(`fr leaves alone (${rule}): ${text}`, () => {
    assert.deepEqual(hit(text, rule, mode).map((f) => f.text), []);
  });
}

test('every French rule has a positive and a negative test', () => {
  const ids = RULES_FR.map((r) => r.id);
  for (const id of ids) {
    assert.ok(POSITIVE.some((p) => p[1] === id), `no positive test for ${id}`);
    assert.ok(NEGATIVE.some((n) => n[1] === id), `no negative test for ${id}`);
  }
  assert.ok(ids.length >= 30, `${ids.length} rules`);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
});

test('every French rule cites a Code point with a known URL, and the English rules are untouched', () => {
  for (const r of RULES_FR) {
    assert.ok(r.id.startsWith('fr-') && r.point && r.message && r.modes.length, r.id);
    assert.ok(CODE_URL[r.point], `no URL for point ${r.point} (${r.id})`);
    assert.equal(r.url, CODE_URL[r.point]);
  }
  assert.ok(!RULES.some((r) => r.id.startsWith('fr-')));
});

test('clean Code-style paragraph gives no findings', () => {
  const clean = 'Le 1er janvier 2026, la Commission européenne a adopté le règlement (UE) 2026/12; il s’applique à compter du 15 juin 2026.\n'
    + 'Le budget s’élève à 12 500 000 EUR, soit 2,5\u00A0% de plus qu’en 2025 (voir l’article 1er, deuxième alinéa).\n'
    + 'La Belgique, l’Allemagne et la France ont signé; le président de la Commission a salué «un accord historique».\n'
    + 'La réunion aura lieu à 18 h 30 à Bruxelles, en présence d’Eurostat et de la BCE.';
  assert.deepEqual(fr(clean).map((f) => `${f.rule}: ${f.text}`), []);
});

test('French mode skips English paragraphs; English mode is unchanged by the French rules', () => {
  const en = 'The Commission adopted the regulation on 1 January 2026 and the Member States have to apply it : this is the rule.';
  assert.deepEqual(fr(en), []);
  const mixed = `${en}\nLa Commission européenne a adopté le règlement : il s’applique aux États membres dès le 1 janvier 2026.`;
  const found = fr(mixed);
  assert.ok(found.length >= 2 && found.every((f) => f.start > en.length));
  assert.ok(check('La commission européenne : 30%.', {}).every((f) => !f.rule.startsWith('fr-')));
  assert.throws(() => check('x', { lang: 'de' }), /unknown language/);
});

test('applyFixes rewrites a French paragraph into Code style', () => {
  const text = 'Le 1 janvier 2026, la commission européenne a versé EUR 1.500.000 aux Etats membres : 30% de plus.';
  const out = applyFixes(text, fr(text));
  assert.equal(out, 'Le 1er janvier 2026, la Commission européenne a versé 1 500 000 EUR aux États membres: 30 % de plus.');
  assert.deepEqual(fr(out).filter((f) => f.severity !== 'info'), []);
});
