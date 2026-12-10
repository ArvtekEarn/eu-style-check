"""Chromium end-to-end test of the built site (dist/) with a configured Pro and a mocked Lemon Squeezy License API.
Run: node tools/build_site.mjs && python3 tests/e2e_site.py"""
import http.server, socketserver, threading, os, sys, zipfile, io, functools, json, urllib.parse
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dist = os.path.join(root, 'dist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=dist)
srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{port}/'
fails = []
def ok(cond, msg):
    print(('ok   ' if cond else 'FAIL ') + msg); cond or fails.append(msg)
CONFIG = "export default { freeCommentLimit: 15, price: '€29 one-off', lemonSqueezy: { storeId: 111, productId: 222, checkoutUrl: 'https://example.lemonsqueezy.com/buy/x' } };"
calls = []
def ls_api(route):
    action = route.request.url.rsplit('/', 1)[1]
    params = dict(urllib.parse.parse_qsl(route.request.post_data or ''))
    calls.append((action, params))
    good = params.get('license_key') == 'GOOD-KEY'
    meta = {'store_id': 111, 'product_id': 222, 'customer_email': 'buyer@example.eu'}
    if action == 'activate':
        body = {'activated': True, 'error': None, 'instance': {'id': 'inst-1'}, 'meta': meta} if good else {'activated': False, 'error': 'license_key not found.'}
    elif action == 'validate':
        body = {'valid': good, 'error': None if good else 'license_key not found.', 'meta': meta}
    else:
        body = {'deactivated': True}
    route.fulfill(status=200 if good else 404, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(body))
def docx_comments(pg):
    pg.evaluate("document.getElementById('download') && document.getElementById('download').remove()")
    with pg.expect_download() as dl:
        pg.set_input_files('#file', os.path.join(root, 'tests/fixtures/sample.docx'))
        pg.wait_for_selector('#download'); pg.click('#download')
    z = zipfile.ZipFile(io.BytesIO(open(dl.value.path(), 'rb').read()))
    return z.read('word/comments.xml').decode().count('<w:comment ')
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(); errors = []
    ctx.route('**/config.js', lambda r: r.fulfill(content_type='text/javascript', body=CONFIG))
    ctx.route('https://api.lemonsqueezy.com/**', ls_api)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
    # a rule page links into the checker with its example prefilled
    pg.goto(base + 'rules/date-format/')
    ok('Dates and times' in pg.inner_text('h1'), 'rule page renders')
    pg.click('text=Try this example in the checker'); pg.wait_for_selector('#findings li')
    ok('June 6th, 2016' in pg.input_value('#input'), 'example prefilled from link')
    ok('6⍽June 2016' in pg.inner_text('#findings').replace(' ', '⍽'), 'finding shown for prefilled example')
    # free with Pro on sale: buy link + key box, 15 comments
    ok(pg.locator('#proBuy').get_attribute('href') == 'https://example.lemonsqueezy.com/buy/x', 'buy link from config')
    ok(docx_comments(pg) == 15, 'free: 15 comments')
    ok('Pro comments every finding' in pg.inner_text('#limitNote'), 'upsell note')
    pg.fill('#proKey', 'BAD'); pg.click('#proUnlock'); pg.wait_for_function("document.querySelector('#proMsg').textContent.includes('not found')")
    ok(True, 'bad key refused')
    pg.fill('#proKey', 'GOOD-KEY'); pg.click('#proUnlock'); pg.wait_for_selector('#pro[data-state=pro]')
    ok('buyer@example.eu' in pg.inner_text('#pro'), 'Pro active with email')
    n = docx_comments(pg)
    ok(n == 16, f'Pro: all {n} findings commented')
    # reload: saved key re-validated
    pg.reload(); pg.wait_for_selector('#pro[data-state=pro]')
    ok(calls[-1][0] == 'validate' and calls[-1][1].get('instance_id') == 'inst-1', f'revalidated on load: {calls[-1]}')
    pg.click('#proRemove'); pg.wait_for_selector('#pro[data-state=free]')
    ok(any(c[0] == 'deactivate' for c in calls), 'remove frees the activation')
    ok(not errors, f'no page errors {errors}')
    b.close()
srv.shutdown()
sys.exit(1 if fails else 0)
