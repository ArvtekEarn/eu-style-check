"""Chromium end-to-end test of web/index.html. Run: python3 tests/e2e_web.py (serves the project folder on a free port)."""
import http.server, socketserver, threading, os, sys, zipfile, io, functools
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=root)
srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def ok(cond, msg):
    print(('ok   ' if cond else 'FAIL ') + msg); cond or fails.append(msg)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/web/index.html'); pg.wait_for_selector('#findings li')
    ok(pg.locator('#findings li').count() >= 10, f"sample text findings: {pg.locator('#findings li').count()}")
    ok('6⍽June 2016' in pg.inner_text('#findings').replace(' ', '⍽'), 'date suggestion shown')
    pg.fill('#input', 'A grant of 500 EUR was paid.'); pg.click('#run')
    ok('EUR⍽500' in pg.inner_text('#findings'), 'standard mode suggests EUR 500')
    pg.select_option('#mode', 'web')
    ok('€500' in pg.inner_text('#findings'), 'web mode suggests €500')
    pg.select_option('#mode', 'standard')
    pg.fill('#input', 'The member states will organize it.'); pg.click('#copyFixed')
    ok(pg.input_value('#input') == 'The Member States will organise it.', 'fixes applied: ' + pg.input_value('#input'))
    with pg.expect_download() as dl:
        pg.set_input_files('#file', os.path.join(root, 'tests/fixtures/sample.docx'))
        pg.wait_for_selector('#download'); pg.click('#download')
    data = open(dl.value.path(), 'rb').read()
    z = zipfile.ZipFile(io.BytesIO(data))
    n = z.read('word/comments.xml').decode().count('<w:comment ')
    ok(n == 15, f'free version: downloaded docx has {n} comments (limit 15)')
    ok('first 15 of' in pg.inner_text('#limitNote'), 'limit note: ' + pg.inner_text('#limitNote'))
    ok('coming soon' in pg.inner_text('#pro'), 'Pro coming soon shown while unset')
    ok(dl.value.suggested_filename.endswith('(EU style comments).docx'), dl.value.suggested_filename)
    ok(not errors, f'no page errors {errors}')
    b.close()
srv.shutdown()
sys.exit(1 if fails else 0)
