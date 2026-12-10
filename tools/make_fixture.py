"""Builds tests/fixtures/sample.docx (python-docx): formatted runs split mid-word, a table, a tab, a footnote-free body.
Run: python3 tools/make_fixture.py"""
import docx, sys
from docx.shared import Pt
d = docx.Document()
d.add_heading('Progress report 2026', 1)
p = d.add_paragraph()
p.add_run('On June 6th, 2016 the ')
r = p.add_run('member st'); r.bold = True
p.add_run('ates agreed to organize a meeting at 9:30.')
p = d.add_paragraph('The budget of 15,000 EUR was approved between 2015-2020, i.e., by the Commission.')
p = d.add_paragraph()
p.add_run('Mr. Smith').italic = True
p.add_run('\tsaid "the program works" and it rose 25 % in the Czech Republic.')
t = d.add_table(rows=1, cols=2)
t.cell(0, 0).text = 'Cost: 2,5 million euros'
t.cell(0, 1).text = 'Clean cell: EUR 300 on 6 June 2016.'
d.add_paragraph('This sentence is fine: the Commission adopted it on 6 June 2016.')
d.add_paragraph('AT&T <tags> & “quotes” stay escaped.')
d.save(sys.argv[1] if len(sys.argv) > 1 else 'tests/fixtures/sample.docx')
