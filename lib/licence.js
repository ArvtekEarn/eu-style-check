// Pro licence check in the browser through Lemon Squeezy's public License API (no API key needed, CORS open).
// Docs: https://docs.lemonsqueezy.com/api/license-api . fetch and storage are injected so the logic is testable.
export const LS_API = 'https://api.lemonsqueezy.com/v1/licenses';
export const STORAGE_KEY = 'eu-style-check.licence';
export const OFFLINE_GRACE_DAYS = 14;

export function proAvailable(config) {
  const ls = config && config.lemonSqueezy;
  return !!(ls && ls.storeId && ls.productId && ls.checkoutUrl);
}

async function call(fetchFn, action, params) {
  let res;
  try {
    res = await fetchFn(`${LS_API}/${action}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params).toString(),
    });
  } catch (e) { return { network: true, error: 'Could not reach the licence server. Check your connection.' }; }
  let data = {};
  try { data = await res.json(); } catch { if (res.status >= 500) return { network: true, error: 'The licence server is not answering.' }; }
  if (res.status >= 500) return { network: true, error: 'The licence server is not answering.' };
  return { status: res.status, data };
}

// The key must belong to *our* product: any other Lemon Squeezy key would validate too.
function ours(data, config) {
  const m = data && data.meta, ls = config.lemonSqueezy;
  return !!m && String(m.store_id) === String(ls.storeId) && String(m.product_id) === String(ls.productId);
}

const WRONG_PRODUCT = 'This licence key is not for EU Style Check Pro.';

/** First use of a key on this browser: activates one instance (counts against the activation limit). */
export async function activate(key, { config, fetchFn = globalThis.fetch, storage, now = Date.now(), instanceName = 'browser' }) {
  key = String(key || '').trim();
  if (!proAvailable(config)) return { ok: false, error: 'Pro is not on sale yet.' };
  if (!key) return { ok: false, error: 'Paste your licence key.' };
  const r = await call(fetchFn, 'activate', { license_key: key, instance_name: instanceName });
  if (r.network) return { ok: false, error: r.error };
  const d = r.data;
  if (!d.activated) return { ok: false, error: d.error || 'This licence key is not valid.' };
  if (!ours(d, config)) {
    if (d.instance && d.instance.id) await call(fetchFn, 'deactivate', { license_key: key, instance_id: d.instance.id });
    return { ok: false, error: WRONG_PRODUCT };
  }
  const saved = { key, instanceId: d.instance && d.instance.id, validatedAt: now, email: d.meta.customer_email || '' };
  storage && storage.setItem(STORAGE_KEY, JSON.stringify(saved));
  return { ok: true, licence: saved };
}

/** On page load: re-validates the saved key. Offline → still Pro for OFFLINE_GRACE_DAYS after the last check. */
export async function checkSaved({ config, fetchFn = globalThis.fetch, storage, now = Date.now() }) {
  if (!proAvailable(config) || !storage) return { pro: false };
  let saved;
  try { saved = JSON.parse(storage.getItem(STORAGE_KEY) || 'null'); } catch { saved = null; }
  if (!saved || !saved.key) return { pro: false };
  const params = { license_key: saved.key };
  if (saved.instanceId) params.instance_id = saved.instanceId;
  const r = await call(fetchFn, 'validate', params);
  if (r.network) {
    const fresh = now - (saved.validatedAt || 0) < OFFLINE_GRACE_DAYS * 864e5;
    return fresh ? { pro: true, offline: true, licence: saved } : { pro: false, error: r.error };
  }
  if (r.data.valid && ours(r.data, config)) {
    saved.validatedAt = now;
    storage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return { pro: true, licence: saved };
  }
  storage.removeItem(STORAGE_KEY);
  return { pro: false, error: r.data.error || (r.data.valid ? WRONG_PRODUCT : 'Your licence is no longer valid (expired, refunded or disabled).') };
}

/** "Remove from this browser": frees the activation so the key can be used elsewhere. */
export async function deactivate({ fetchFn = globalThis.fetch, storage }) {
  let saved = null;
  try { saved = JSON.parse(storage.getItem(STORAGE_KEY) || 'null'); } catch {}
  storage.removeItem(STORAGE_KEY);
  if (saved && saved.key && saved.instanceId) await call(fetchFn, 'deactivate', { license_key: saved.key, instance_id: saved.instanceId });
  return { ok: true };
}

/** How many Word comments a .docx gets: unlimited with Pro. */
export function commentLimit(config, pro) {
  return pro ? Infinity : config.freeCommentLimit;
}
