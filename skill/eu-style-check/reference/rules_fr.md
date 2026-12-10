| Rule | Code point | Level | Modes | What it checks |
|---|---|---|---|---|
| fr-espace-avant-ponctuation | 6.4 | error | standard, legal, web | Code (convention interinstitutionnelle): pas d’espace avant ; : ! ? («xx; xx», «xx: xx»). |
| fr-guillemets-espaces | 6.4 | error | standard, legal, web | Code: pas d’espace à l’intérieur des guillemets: «xx». |
| fr-espace-avant-virgule | 6.4 | error | standard, legal, web | Pas d’espace avant la virgule ni avant le point. |
| fr-pourcentage-espace | 6.4 | warning | standard, legal, web | Espace insécable entre le nombre et % («30 %»). |
| fr-degre-espace | 6.4 | warning | standard, legal, web | Espace insécable entre le nombre et °C, sans espace entre ° et C («44 °C»). |
| fr-numero-signe | 6.4 | warning | standard, legal, web | Dans «nº», utiliser le «º» ordinal (Alt 167 ou Alt 0186), pas le signe degré «°». |
| fr-points-suspension | 10.1.9 | info | standard, legal, web | Les points de suspension sont toujours au nombre de trois: le caractère «…». |
| fr-etc-suspension | C | error | standard, legal, web | Soit «etc.», soit «…», mais pas les deux ensemble; «etc.» ne prend qu’un seul point (10.1.2). |
| fr-etc-virgule | C | warning | standard, legal, web | Dans le corps d’une phrase, «etc.» est toujours suivi d’une virgule: «les prix, les produits, etc., ne…». |
| fr-guillemets-droits | 4.2.3 | warning | standard, legal, web | Guillemets français «…» au premier niveau (guillemets anglais “…” au second niveau seulement). |
| fr-guillemets-anglais | 4.2.3 | warning | standard, legal, web | Guillemets «…» au premier niveau; “…” uniquement à l’intérieur de «…». |
| fr-deux-points-en-effet | 10.1.4 | info | standard, legal, web | Éviter le deux-points suivi de «en effet» (tour pléonastique). |
| fr-decimale-point | 6.5 | warning | standard, legal, web | La virgule sépare les unités des décimales: «2,5». |
| fr-milliers-point | 6.5 | error | standard, legal, web | Les milliers se séparent par une espace (insécable), jamais par un point: «14 540». |
| fr-milliers-virgule | 6.5 | error | standard, legal, web | La virgule est réservée aux décimales: séparer les milliers par une espace insécable («1 000 000»). |
| fr-milliers-espace | 10.4.1 | info | standard, legal, web | L’espace entre les tranches de trois chiffres doit être protégée (insécable). |
| fr-annees-abregees | 10.4.1 | error | standard, legal, web | Écrire les années en entier: «1960-1970», «la campagne 1980/1981» (et non «1960-70», «1980/81»). |
| fr-ordinaux | A3 | error | standard, legal, web | Ordinaux abrégés: «e» (2e, XXe siècle), «er»/«re» pour premier/première (1er, 1re), en exposant. |
| fr-date-zero | 10.4.1 | error | standard, legal, web | Dates en chiffres (références): sans zéro initial, «le 6.6.1944» (et non «06.06.1944»). |
| fr-date-chiffres | 10.4.1 | warning | standard, legal, web | Dans le texte, le nom du mois s’écrit en toutes lettres («le 6 juin 2016»); la forme 6.6.2016 est réservée aux références entre parenthèses ou en note. |
| fr-premier-du-mois | A3 | error | standard, legal, web | Le premier jour du mois s’écrit «1er» (er en exposant): «1er janvier». |
| fr-mois-majuscule | 10.4.1 | error | standard, legal, web | Les noms de mois s’écrivent avec une minuscule: «15 juin 1986». |
| fr-heure | 10.4.1 | error | standard, legal, web | L’heure s’écrit «18 h 30» (h sans point, entre deux espaces fines), et non «18h30» ni «18:30». |
| fr-article-premier | A3 | warning | standard, legal | En référence, «article 1er» («Article premier» en titre; les accords internationaux font exception). |
| fr-alinea-numero | C | warning | standard, legal, web | Écrire «premier alinéa», «deuxième alinéa», etc. (et non «alinéa 1», «alinéa 2»). |
| fr-amendement-numero | C | warning | standard, legal, web | Écrire «amendement 1» (et non «amendement nº 1»). |
| fr-monnaie-avant-montant | 7.3.3 | error | standard, legal, web | En français, le code ISO ou le symbole se place après le montant, séparé par une espace: «30 EUR», «30 €». |
| fr-monnaie-espace | 7.3.3 | error | standard, legal, web | Une espace (insécable) entre le montant et le code ou le symbole: «30 EUR». |
| fr-symbole-euro | 7.3.3 | warning | standard, legal | Le symbole € est réservé aux graphiques, à la vulgarisation et aux communiqués de presse; dans les documents et les actes, «EUR». |
| fr-abreviations-monnaie | A3 | error | standard, legal, web | Abréviations à proscrire (MEUR, Meuro, M€, MECU, k€): écrire «Mio EUR», «Mrd EUR» ou le nombre en entier. |
| fr-million-eur | 7.3.3 | error | standard, legal, web | Formes admises: «10 millions d’EUR», «10 millions d’euros», «10 Mio EUR»; jamais «10 millions EUR», «10 Mio euros» ni «10 Mio d’EUR». |
| fr-euro-graphie | 7.3.1 | error | standard, legal, web | Un euro, des euros: minuscule, et «s» au pluriel («500 euros»). |
| fr-zone-euro | 7.3.1 | error | standard, legal, web | «zone euro» est le seul terme à utiliser (pas «eurozone» ni «euroland»). |
| fr-montant-jo-chiffres | 7.3.3 | warning | legal | Au Journal officiel, les montants s’écrivent tout en chiffres avec le code EUR: «1 000 000 EUR» (et non «1 million d’EUR»). |
| fr-ordre-protocolaire | 7.1.2 | warning | standard, legal, web | États membres dans l’ordre protocolaire (Belgique, Bulgarie, Tchéquie, Danemark, Allemagne, …). |
| fr-code-grece | 7.1.1 | warning | standard, legal, web | Code pays: EL pour la Grèce (et non GR). |
| fr-noms-pays | 7.1.1 | error | standard, legal, web | Dénominations des pays (Pays-Bas, Irlande, Macédoine du Nord, Confédération suisse). |
| fr-institution-minuscule | 10.2.1 | error | standard, legal, web | Majuscule au premier nom des institutions et organes: «Commission européenne», «Union européenne». |
| fr-majuscules-excessives | 10.2.1 | error | standard, legal, web | Seul le premier nom prend la majuscule: «Union européenne», «Banque centrale européenne», «États membres». |
| fr-etat-accent | 7.1.1 | warning | standard, legal, web | Majuscules accentuées, sans trait d’union après «État»: «État», «États membres», «États-Unis». |
| fr-fonction-minuscule | 10.2.1 | warning | standard, legal, web | Fonctions et titres avec une minuscule: «le président de la Commission», «le directeur général» (majuscule seulement en adresse directe). |
| fr-acte-minuscule | 10.2.1 | warning | standard, legal, web | Types d’actes et de documents avec une minuscule: «le règlement (UE) 2016/679», «la directive», «la communication». |
| fr-sigle-points | 10.6 | warning | standard, legal, web | Sigles et acronymes sans points: «UE», «BCE», «ONU». |
| fr-sigle-long | 10.6 | warning | standard, legal, web | Sigles de six lettres et plus: capitale initiale puis minuscules («Unesco», «Eurostat», «Frontex»). |
| fr-sigle-sans-article | C | info | standard, legal, web | «Eurostat», «Europol», «Eurocontrol»: sans article défini («Eurostat a décidé», «d’Eurostat»). |
| fr-anglicismes | C | warning | standard, legal, web | Anglicismes à éviter (annexe C). |
| fr-tournures | C | warning | standard, legal, web | Tournures fautives ou déconseillées (annexe C). |
| fr-numero-acte | 1.2.2 | error | standard, legal, web | Depuis 2015, l’année précède le numéro d’ordre et «nº» n’est pas utilisé: «règlement (UE) 2016/679». |
