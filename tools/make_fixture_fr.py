"""Builds tests/fixtures/sample_fr.docx (python-docx): a French Commission-style text with Code de rédaction errors,
a run split mid-word, a table and one English paragraph (must be skipped in French mode).
Run: python3 tools/make_fixture_fr.py"""
import docx, sys
d = docx.Document()
d.add_heading('Rapport annuel 2026', 1)
p = d.add_paragraph()
p.add_run('Le 1 janvier 2026, la commission ')
r = p.add_run('europ'); r.bold = True
p.add_run('éenne a versé EUR 1.500.000 aux Etats membres : 30% de plus.')
p = d.add_paragraph('La réunion aura lieu à 18h30 avec la France, la Belgique et l’Allemagne, suite à l’accord sur base du "pacte vert".')
t = d.add_table(rows=1, cols=2)
t.cell(0, 0).text = 'Coût : 10 MEUR'
t.cell(0, 1).text = 'Cellule correcte: 12\u00a0500 EUR le 6 juin 2026.'
d.add_paragraph('The Commission adopted the regulation on 1 January 2026 and the Member States have to apply it : this is the rule.')
d.add_paragraph('Cette phrase est correcte: le règlement (UE) 2016/679 s’applique.')
d.add_paragraph('AT&T <balises> & «guillemets» restent échappés.')
d.save(sys.argv[1] if len(sys.argv) > 1 else 'tests/fixtures/sample_fr.docx')
