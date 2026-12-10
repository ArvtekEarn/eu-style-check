"""Chromium end-to-end test of the French page web/fr/index.html. Run: python3 tests/e2e_web_fr.py"""
import http.server, socketserver, threading, os, sys, zipfile, io, functools
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def ok(cond, msg):
    print(('ok   ' if cond else 'FAIL ') + msg); cond or fails.append(msg)
NB = ' '
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/web/fr/index.html'); pg.wait_for_selector('#findings li')
    n = pg.locator('#findings li').count()
    ok(n >= 15, f'texte d’exemple: {n} remarques')
    txt = pg.inner_text('#findings')
    ok('1er janvier' in txt and 'Code 6.4' in txt, 'suggestion 1er janvier et renvoi au Code 6.4')
    ok(pg.locator('#findings a[href^="https://style-guide.europa.eu/fr/content/"]').count() == n, 'chaque remarque a un lien vers le Code')
    ok('remarque(s)' in pg.inner_text('#summary'), 'résumé en français: ' + pg.inner_text('#summary'))
    pg.fill('#input', 'Le prix est de 30 € par personne.'); pg.click('#run')
    ok('EUR' in pg.inner_text('#findings'), 'mode standard: € → EUR')
    pg.select_option('#mode', 'web')
    ok(pg.locator('#findings li').count() == 0, 'mode web: € admis')
    pg.select_option('#mode', 'standard')
    pg.fill('#input', 'La commission européenne a versé EUR 1.500.000 aux Etats membres : 30% de plus.'); pg.click('#copyFixed')
    want = f'La Commission européenne a versé 1{NB}500{NB}000{NB}EUR aux États membres: 30{NB}% de plus.'
    ok(pg.input_value('#input') == want, 'corrections appliquées: ' + pg.input_value('#input'))
    with pg.expect_download() as dl:
        pg.set_input_files('#file', os.path.join(root, 'tests/fixtures/sample_fr.docx'))
        pg.wait_for_selector('#download'); pg.click('#download')
    z = zipfile.ZipFile(io.BytesIO(open(dl.value.path(), 'rb').read()))
    comments = z.read('word/comments.xml').decode()
    ok(comments.count('<w:comment ') == 14, f"docx: {comments.count('<w:comment ')} commentaires")
    ok('[Code de rédaction 6.4]' in comments, 'commentaires citent le Code')
    ok(dl.value.suggested_filename.endswith('(commentaires Code de rédaction).docx'), dl.value.suggested_filename)
    ok('bientôt' in pg.inner_text('#pro'), 'Pro: bientôt disponible')
    ok(not errors, f'aucune erreur de page {errors}')
    b.close()
srv.shutdown()
sys.exit(1 if fails else 0)
