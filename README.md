# EU Style Check

Checks English text and Word documents against the European Commission's *English Style Guide* (DG Translation, last updated 12 August 2026).
62 rules, each citing the guide's point. Runs in the browser, on the command line (Node 18+, no dependencies) and as a Claude skill.

```
node cli.mjs check report.docx --mode standard        # list findings
node cli.mjs annotate report.docx report-checked.docx # Word comment on each finding
node cli.mjs check draft.txt --fix                     # apply the fixes
node cli.mjs rules                                     # the rule table
node cli.mjs check rapport.docx --lang fr               # French: Code de rédaction interinstitutionnel (48 rules)
```
Web page: serve the folder and open `web/index.html` (French: `web/fr/index.html`). Tests: `node --test tests/`, `python3 tests/e2e_web.py`, `python3 tests/e2e_web_fr.py`, and after `node tools/build_site.mjs`, `python3 tests/e2e_site.py`.
Static site for GitHub Pages: `node tools/build_site.mjs` (→ `dist/`), publish with `tools/deploy_pages.sh`. Free/Pro settings: `web/config.js`.
After changing `lib/`, run `tools/build_skill.sh`.

Rules adapted from the English Style Guide and Country Compendium, and from the Code de rédaction interinstitutionnel (French part), © European Union, reuse authorised with acknowledgement.
Not affiliated with or endorsed by the European Commission. fflate (MIT) is vendored in `lib/vendor/`.
© 2026 ArvtekEarn. All rights reserved.
