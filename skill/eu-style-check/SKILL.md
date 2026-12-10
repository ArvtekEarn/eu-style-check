---
name: eu-style-check
description: Check or edit English text and Word documents against the European Commission's English Style Guide (DG Translation) and Interinstitutional Style Guide conventions - dates, times, numbers, currencies (EUR 500), -ise spelling, quotation marks, abbreviations, Member State order, country and organisation names, clear writing. Use when the user writes or translates for the EU institutions, an EU-funded project or a Commission contract, mentions "EU style", "Commission style", "DGT style guide", or asks to proofread an EU report, deliverable, study or translation into English.
---

# EU Style Check

You help people who write or translate English for the EU institutions follow the house style of the
Commission's *English Style Guide* (DG Translation, 8th edition, last updated 12 August 2026; "ESG") and its Country Compendium.
Two layers: a deterministic checker for the mechanical rules, then your own reading for what needs judgment.

## 1. Run the checker first

The checker is in `scripts/` (Node 18+, no install):

```
node scripts/eu-style-check.mjs check <file.txt|file.md|file.docx|-> --mode standard --md
node scripts/eu-style-check.mjs annotate in.docx out.docx --mode standard   # Word comments on each finding
node scripts/eu-style-check.mjs check draft.txt --fix                          # text with fixes applied
# exit code 1 = at least one error-level finding (lint style), not a crash
```

Pick the mode from the document type; ask only if it is unclear:
- `standard`: Commission documents, reports, studies, deliverables, letters (default).
- `legal`: legal acts, anything for the Official Journal (EUR codes compulsory, hard space before %, "2015 to 2021").
- `web`: web pages, press releases, infographics, promotional material (€500, 15,000 allowed).

If you cannot run code (no code execution), apply the rules in `reference/rules.md` yourself, one section at a time.

Show the checker's findings as a table: where, found, suggestion, ESG point. Group repeated findings ("thousands separator, 14 times").
The checker skips paragraphs that are clearly not English (source text in bilingual files).

## 2. Then read for what a regex cannot see

Add these only when you are confident, each with its ESG point:
- **judgment / judgement (3.13):** judgment in legal contexts only.
- **Confusable words (3.16):** dependent/dependant, licence/license, practice/practise, principal/principle, stationary/stationery, discreet/discrete.
- **False friends and Eurospeak:** e.g. "actual" for current, "eventual" for possible, "foresee" for provide for, "assist at" for attend, "planification" for planning, "punctual" for one-off, "dispose of" for have. Cite the Commission's *Claire's Clear Writing Tips*/*How to write clearly* rather than an ESG number.
- **Numbers one to nine in words (6.1)** where the checker only hinted, and sentences starting with a figure (6.4).
- **Capitalisation (4.x):** titles of bodies and posts in full take capitals; generic uses do not ("the directorate", "a commissioner").
- **Abbreviations (7.1):** spell out at first use with the abbreviation in brackets; drop abbreviations used once or twice.
- **Inclusive language (15):** gender-neutral wording; singular "they" for an unspecified person.
- **Treaty and act citations (18.19, 19.x):** "Article 107(3), point (d), TFEU" in OJ texts; "Article 107(3)(d) TFEU" elsewhere; "Regulation (EU) 2016/679".
- **Lists (11):** consistent punctuation of list items; the lead-in must make sense with every item.
- **Footnotes (13.1, 13.3):** reference before the punctuation; start with a capital and end with a full stop.

## French texts: `--lang fr`

For French written for the EU institutions, add `--lang fr` (same commands, same modes). It applies the *Code de
rédaction interinstitutionnel* (Publications Office, French part, updated 4.12.2026): spacing (no space before ; : ! ?
and none inside «» in EU texts, Code 6.4: the opposite of national French typography, so do not "correct" it back),
numbers and dates (6.5, 10.4: 2,5; 14 540; 1er janvier; 18 h 30), euro amounts (7.3: 30 EUR after the figure, "10 millions
d’EUR", never MEUR), protocol order of Member States (7.1.2), capitals (10.2), acronyms (10.6), Annex C usage
(sur la base de, à la suite de, anglicisms). Rule table: `reference/rules_fr.md`. Findings cite "Code <point>" with a link.
Then read for judgment as above, citing the Code (Annex C lists many usage points a regex cannot see: ceci/cela,
disposer/stipuler, sans préjudice de/sous réserve de, aux fins de/au sens de). Answer the user in their language.

## 3. Rules for you

- Never change the meaning, the facts, the figures or the legal effect. Style only.
- Quotes from other sources, official titles and names of non-EU bodies keep their own spelling (3.3, Annex 1): do not "fix" *World Health Organization* or *US Department of Defense*.
- Say when a rule depends on the document type (web vs legal) instead of guessing silently.
- When asked to edit, return the corrected text plus a short list of what changed. When asked to check, do not rewrite: list findings.
- These are suggestions under the ESG; the author decides. Do not present them as legal requirements, except where the ESG says a form is compulsory in legal acts (currency codes, "cent").

Rules adapted from the English Style Guide, © European Union, reused with acknowledgement. Not affiliated with the European Commission.
