// Pages SEO françaises: une par famille de règles du Code de rédaction. Comme families.mjs: les exemples passent par le
// vrai moteur au moment du build; tests/site_fr.test.mjs vérifie que «avant» est signalé et que «après» est propre.
export const FAMILIES_FR = [
  {
    slug: 'espaces-ponctuation',
    title: 'Espaces et ponctuation selon le Code de rédaction de l’UE: pas d’espace avant ; : ! ?',
    h1: 'Espaces et ponctuation dans les textes de l’UE',
    description: 'Le Code de rédaction interinstitutionnel (point 6.4) supprime l’espace avant ; : ! ? et dans les guillemets «xx». Règles, exemples avant/après et vérificateur gratuit.',
    rules: ['fr-espace-avant-ponctuation', 'fr-guillemets-espaces', 'fr-espace-avant-virgule', 'fr-pourcentage-espace', 'fr-degre-espace', 'fr-numero-signe', 'fr-points-suspension', 'fr-etc-suspension', 'fr-etc-virgule', 'fr-guillemets-droits', 'fr-guillemets-anglais', 'fr-deux-points-en-effet'],
    intro: [
      'Dans les textes des institutions, organes et organismes de l’UE, le Code de rédaction retient une convention commune à toutes les langues (point 6.4, «résultat d’un accord interinstitutionnel»): <strong>pas d’espace avant le point-virgule, le deux-points, le point d’exclamation et le point d’interrogation</strong>, et <strong>pas d’espace à l’intérieur des guillemets</strong>: <strong>«xx»</strong>. C’est l’inverse de la typographie française nationale, et donc de ce que proposent les correcteurs généralistes.',
      'En revanche, une espace insécable précède <strong>%</strong> et <strong>°C</strong> (<strong>30 %</strong>, <strong>44 °C</strong>). Les guillemets français «…» servent au premier niveau, les guillemets anglais “…” au second. «etc.» ne prend qu’un point, jamais suivi de points de suspension, et il est suivi d’une virgule dans le corps d’une phrase.',
    ],
    examples: [
      { before: 'La Commission a présenté sa proposition : elle sera examinée en juin !' },
      { before: 'Le principe du « pollueur-payeur » couvre 30% des coûts.' },
      { before: 'Les prix, les produits, etc. seront harmonisés; il demanda des draps, des couvertures, etc...' },
      { before: 'Le règlement parle de "transparence".' },
    ],
  },
  {
    slug: 'nombres-dates',
    title: 'Nombres, dates et heures dans les textes de l’UE: 2,5; 14 540; 1er janvier; 18 h 30',
    h1: 'Nombres, dates et heures selon le Code de rédaction',
    description: 'Virgule décimale, espace entre les milliers, «1er janvier», dates en toutes lettres, «18 h 30», «article 1er», «deuxième alinéa»: les règles du Code de rédaction de l’UE avec exemples.',
    rules: ['fr-decimale-point', 'fr-milliers-point', 'fr-milliers-virgule', 'fr-milliers-espace', 'fr-annees-abregees', 'fr-ordinaux', 'fr-date-zero', 'fr-date-chiffres', 'fr-premier-du-mois', 'fr-mois-majuscule', 'fr-heure', 'fr-article-premier', 'fr-alinea-numero', 'fr-amendement-numero'],
    intro: [
      'La <strong>virgule</strong> sépare les unités des décimales (<strong>2,5</strong>); les milliers se groupent par trois avec une <strong>espace insécable</strong>, jamais un point (<strong>14 540</strong>, point 6.5). Les années s’écrivent en entier: <strong>1960-1970</strong>, <strong>la campagne 1980/1981</strong>.',
      'Dans le texte, le mois s’écrit en toutes lettres et en minuscules (<strong>le 15 juin 2026</strong>); le premier du mois est <strong>1er</strong>. La forme 6.6.2016 (sans zéro initial) est réservée aux références. L’heure s’écrit <strong>18 h 30</strong>. On cite «l’article 1er» et «le deuxième alinéa», pas «l’alinéa 2».',
    ],
    examples: [
      { before: 'Le 1 janvier 2026, le taux passera de 2.5 à 3.' },
      { before: 'La réunion du 15/06/2026 commence à 18h30.' },
      { before: 'Une aide de 1.500.000 a été versée pour la période 2021-27.' },
      { before: 'Voir l’article 1 et l’alinéa 2 du règlement.' },
    ],
  },
  {
    slug: 'euro-montants',
    title: 'Écrire les montants en euros dans les textes de l’UE: 30 EUR, 10 millions d’EUR, zone euro',
    h1: 'Montants en euros selon le Code de rédaction',
    description: 'En français, le code EUR suit le montant (30 EUR); «10 millions d’EUR» ou «10 Mio EUR», jamais MEUR; € réservé au web et aux graphiques. Règles du point 7.3 avec exemples.',
    rules: ['fr-monnaie-avant-montant', 'fr-monnaie-espace', 'fr-symbole-euro', 'fr-abreviations-monnaie', 'fr-million-eur', 'fr-euro-graphie', 'fr-zone-euro', 'fr-montant-jo-chiffres'],
    intro: [
      'En français, le code ISO <strong>EUR</strong> se place <strong>après</strong> le montant, séparé par une espace: <strong>12 500 EUR</strong> (point 7.3.3). Le symbole <strong>€</strong> est réservé aux graphiques, à la vulgarisation et aux communiqués de presse. Au Journal officiel, les montants s’écrivent tout en chiffres: <strong>10 000 000 EUR</strong>.',
      'Avec million et milliard: <strong>10 millions d’EUR</strong>, <strong>10 millions d’euros</strong> ou <strong>10 Mio EUR</strong>, jamais «10 millions EUR», «10 Mio d’EUR» ni «MEUR». Un euro, des <strong>euros</strong>; on écrit <strong>zone euro</strong>, jamais «eurozone».',
    ],
    examples: [
      { before: 'Le budget requis s’élève à EUR 12 500.' },
      { before: 'Le programme dispose de 10 millions EUR, soit 10 MEUR.' },
      { before: 'Une recette de 300 Euros a été perçue dans l’eurozone.' },
      { before: 'Un montant de 100 millions d’EUR est affecté au programme.', mode: 'legal' },
    ],
  },
  {
    slug: 'ordre-protocolaire-etats-membres',
    title: 'Ordre protocolaire des États membres de l’UE en français (et codes pays)',
    h1: 'Ordre protocolaire des États membres',
    description: 'Belgique, Bulgarie, Tchéquie, Danemark, Allemagne…: l’ordre protocolaire des 27 États membres en français, les codes (EL pour la Grèce) et les dénominations à éviter (Hollande).',
    rules: ['fr-ordre-protocolaire', 'fr-code-grece', 'fr-noms-pays'],
    intro: [
      'Les États membres s’énumèrent dans l’<strong>ordre protocolaire</strong>, c’est-à-dire l’ordre alphabétique de leur nom dans la langue d’origine (point 7.1.2): <strong>Belgique, Bulgarie, Tchéquie, Danemark, Allemagne, Estonie, Irlande, Grèce, Espagne, France, Croatie, Italie, Chypre, Lettonie, Lituanie, Luxembourg, Hongrie, Malte, Pays-Bas, Autriche, Pologne, Portugal, Roumanie, Slovénie, Slovaquie, Finlande, Suède</strong>.',
      'Le code de la Grèce est <strong>EL</strong> (et non GR). On écrit <strong>Pays-Bas</strong> (et non Hollande), <strong>Irlande</strong> (et non «République d’Irlande»), <strong>Macédoine du Nord</strong>.',
    ],
    examples: [
      { before: 'La France, la Belgique et l’Allemagne ont signé la déclaration.', after: 'La Belgique, l’Allemagne et la France ont signé la déclaration.' },
      { before: 'Pays participants: BE, DE, GR, FR.' },
      { before: 'Les exportations de la Hollande ont progressé.' },
    ],
  },
  {
    slug: 'majuscules-sigles',
    title: 'Majuscules et sigles dans les textes de l’UE: Commission européenne, États membres, Unesco',
    h1: 'Majuscules et sigles selon le Code de rédaction',
    description: 'Majuscule au seul premier nom des institutions (Banque centrale européenne), minuscule aux fonctions et aux actes (le règlement, le directeur général), sigles sans points, Unesco: points 10.2 et 10.6.',
    rules: ['fr-institution-minuscule', 'fr-majuscules-excessives', 'fr-etat-accent', 'fr-fonction-minuscule', 'fr-acte-minuscule', 'fr-sigle-points', 'fr-sigle-long', 'fr-sigle-sans-article'],
    intro: [
      'Seul le <strong>premier nom</strong> d’une institution prend la majuscule: <strong>Commission européenne</strong>, <strong>Banque centrale européenne</strong>, <strong>Union européenne</strong> (point 10.2.1). Les fonctions et les types d’actes s’écrivent en minuscules: <strong>le président de la Commission</strong>, <strong>le directeur général</strong>, <strong>le règlement (UE) 2016/679</strong>, <strong>la directive</strong>.',
      'Les sigles s’écrivent sans points (<strong>UE</strong>, <strong>BCE</strong>); à partir de six lettres, capitale initiale puis minuscules: <strong>Unesco</strong>, <strong>Eurostat</strong>, <strong>Frontex</strong> (point 10.6). On écrit <strong>États membres</strong>, avec l’accent et sans trait d’union.',
    ],
    examples: [
      { before: 'La commission européenne et la Banque Centrale Européenne ont publié un avis.' },
      { before: 'Le Directeur général a présenté la Directive aux Etats-membres.' },
      { before: 'L’U.E. coopère avec l’UNESCO et l’Eurostat.' },
    ],
  },
  {
    slug: 'anglicismes-tournures',
    title: 'Anglicismes et tournures à éviter dans les textes de l’UE (Code de rédaction, annexe C)',
    h1: 'Anglicismes et tournures à éviter',
    description: '«sur base de», «suite à», «joint venture», «être d’application», «chefs d’État et de gouvernement»: ce que l’annexe C du Code de rédaction de l’UE recommande à la place, avec exemples.',
    rules: ['fr-anglicismes', 'fr-tournures', 'fr-numero-acte'],
    intro: [
      'L’annexe C du Code de rédaction liste les usages propres aux textes de l’UE: <strong>sur la base de</strong> (et non «sur base de»), <strong>à la suite de</strong> (et non «suite à»), <strong>appel d’offres</strong>, <strong>les chefs d’État ou de gouvernement</strong>, <strong>s’applique</strong> plutôt que «est d’application».',
      'Les anglicismes se remplacent: <strong>coentreprise</strong> (joint venture), <strong>savoir-faire</strong> (know-how), <strong>crédit-bail</strong> (leasing), <strong>groupe de pression</strong> (lobby), <strong>courrier électronique</strong> (e-mail). Depuis 2015, les actes se citent sans «nº»: <strong>règlement (UE) 2016/679</strong>.',
    ],
    examples: [
      { before: 'Suite à la réunion, la décision a été prise sur base de l’avis du comité.' },
      { before: 'Les deux entreprises ont créé une joint venture et partagent leur know-how.' },
      { before: 'Ces règles sont d’application depuis le règlement (UE) nº 2016/679.' },
    ],
  },
];
