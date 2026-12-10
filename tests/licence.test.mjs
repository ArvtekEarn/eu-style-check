import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proAvailable, activate, checkSaved, deactivate, commentLimit, STORAGE_KEY, LS_API } from '../lib/licence.js';
import shipped from '../web/config.js';

const config = { freeCommentLimit: 15, lemonSqueezy: { storeId: 111, productId: 222, checkoutUrl: 'https://x.lemonsqueezy.com/buy/abc' } };
const META = { store_id: 111, product_id: 222, customer_email: 'a@b.eu' };

function mem() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}
// Mocked License API: records calls, answers from a table keyed by action.
function api(answers) {
  const calls = [];
  const fetchFn = async (url, init) => {
    const action = url.slice(LS_API.length + 1);
    const params = Object.fromEntries(new URLSearchParams(init.body));
    calls.push({ action, params, init });
    const a = answers[action];
    if (a === 'offline') throw new TypeError('Failed to fetch');
    const { status = 200, body } = typeof a === 'function' ? a(params) : a;
    return { status, json: async () => body };
  };
  return { fetchFn, calls };
}

test('shipped config is free-only until the product exists', () => {
  assert.equal(proAvailable(shipped), false);
  assert.equal(shipped.freeCommentLimit, 15);
  assert.equal(proAvailable(config), true);
  assert.equal(commentLimit(config, false), 15);
  assert.equal(commentLimit(config, true), Infinity);
});

test('activate: valid key for our product is saved with its instance', async () => {
  const s = mem();
  const { fetchFn, calls } = api({ activate: { body: { activated: true, error: null, license_key: { status: 'active' }, instance: { id: 'inst-1' }, meta: META } } });
  const r = await activate('  KEY-1 ', { config, fetchFn, storage: s, now: 1000 });
  assert.equal(r.ok, true);
  assert.equal(calls[0].action, 'activate');
  assert.deepEqual(calls[0].params, { license_key: 'KEY-1', instance_name: 'browser' });
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers['Content-Type'], 'application/x-www-form-urlencoded');
  assert.deepEqual(JSON.parse(s.getItem(STORAGE_KEY)), { key: 'KEY-1', instanceId: 'inst-1', validatedAt: 1000, email: 'a@b.eu' });
});

test('activate: unknown key, activation limit, empty key, Pro not on sale', async () => {
  const s = mem();
  let { fetchFn } = api({ activate: { status: 404, body: { activated: false, error: 'license_key not found.' } } });
  assert.deepEqual(await activate('nope', { config, fetchFn, storage: s }), { ok: false, error: 'license_key not found.' });
  ({ fetchFn } = api({ activate: { status: 400, body: { activated: false, error: 'This license key has reached the activation limit.' } } }));
  assert.match((await activate('k', { config, fetchFn, storage: s })).error, /activation limit/);
  assert.match((await activate('', { config, fetchFn, storage: s })).error, /Paste/);
  assert.match((await activate('k', { config: { ...config, lemonSqueezy: { storeId: null } }, fetchFn, storage: s })).error, /not on sale/);
  assert.equal(s.getItem(STORAGE_KEY), null);
});

test('activate: a key from another Lemon Squeezy product is refused and its activation released', async () => {
  const s = mem();
  const { fetchFn, calls } = api({
    activate: { body: { activated: true, instance: { id: 'i9' }, meta: { store_id: 111, product_id: 999 } } },
    deactivate: { body: { deactivated: true } },
  });
  const r = await activate('OTHER', { config, fetchFn, storage: s });
  assert.equal(r.ok, false);
  assert.match(r.error, /not for EU Style Check Pro/);
  assert.deepEqual(calls[1], { ...calls[1], action: 'deactivate', params: { license_key: 'OTHER', instance_id: 'i9' } });
  assert.equal(s.getItem(STORAGE_KEY), null);
});

test('activate: network failure gives a clean message', async () => {
  const { fetchFn } = api({ activate: 'offline' });
  assert.match((await activate('k', { config, fetchFn, storage: mem() })).error, /Could not reach/);
});

test('checkSaved: valid key stays Pro and refreshes the check date', async () => {
  const s = mem();
  s.setItem(STORAGE_KEY, JSON.stringify({ key: 'K', instanceId: 'i1', validatedAt: 1 }));
  const { fetchFn, calls } = api({ validate: { body: { valid: true, license_key: { status: 'active' }, meta: META } } });
  const r = await checkSaved({ config, fetchFn, storage: s, now: 5000 });
  assert.equal(r.pro, true);
  assert.deepEqual(calls[0].params, { license_key: 'K', instance_id: 'i1' });
  assert.equal(JSON.parse(s.getItem(STORAGE_KEY)).validatedAt, 5000);
});

test('checkSaved: refunded/expired key drops to free and is forgotten', async () => {
  const s = mem();
  s.setItem(STORAGE_KEY, JSON.stringify({ key: 'K', instanceId: 'i1', validatedAt: 1 }));
  const { fetchFn } = api({ validate: { body: { valid: false, error: null, license_key: { status: 'disabled' }, meta: META } } });
  const r = await checkSaved({ config, fetchFn, storage: s });
  assert.equal(r.pro, false);
  assert.match(r.error, /no longer valid/);
  assert.equal(s.getItem(STORAGE_KEY), null);
});

test('checkSaved: offline keeps Pro for 14 days after the last check, then not', async () => {
  const day = 864e5;
  const s = mem();
  s.setItem(STORAGE_KEY, JSON.stringify({ key: 'K', instanceId: 'i1', validatedAt: 0 }));
  const { fetchFn } = api({ validate: 'offline' });
  assert.deepEqual((await checkSaved({ config, fetchFn, storage: s, now: 13 * day })).offline, true);
  assert.equal((await checkSaved({ config, fetchFn, storage: s, now: 15 * day })).pro, false);
  assert.ok(s.getItem(STORAGE_KEY), 'key kept: the server may be back tomorrow');
  const five = api({ validate: { status: 503, body: {} } });
  assert.equal((await checkSaved({ config, fetchFn: five.fetchFn, storage: s, now: day })).pro, true);
});

test('checkSaved: nothing saved, or Pro not configured → free without any network call', async () => {
  const { fetchFn, calls } = api({});
  assert.equal((await checkSaved({ config, fetchFn, storage: mem() })).pro, false);
  const s = mem(); s.setItem(STORAGE_KEY, JSON.stringify({ key: 'K' }));
  assert.equal((await checkSaved({ config: shipped, fetchFn, storage: s })).pro, false);
  assert.equal(calls.length, 0);
});

test('deactivate frees the activation and forgets the key', async () => {
  const s = mem();
  s.setItem(STORAGE_KEY, JSON.stringify({ key: 'K', instanceId: 'i1' }));
  const { fetchFn, calls } = api({ deactivate: { body: { deactivated: true } } });
  await deactivate({ fetchFn, storage: s });
  assert.deepEqual(calls[0].params, { license_key: 'K', instance_id: 'i1' });
  assert.equal(s.getItem(STORAGE_KEY), null);
});
