// The WhatsApp order list: a validated localStorage store plus the message/link builder.
import { CONFIG } from './config.js';
import { t, formatPrice } from './i18n.js';

const KEY = 'bb-order';
const listeners = new Set();
// Per-product caps (stock), set once the catalogue loads; the global max applies until then.
// Declared before read() runs: read() -> clampQty() -> limitOf() needs it initialised.
const limits = new Map();
let items = read();

// Reads and sanitises the saved list — anything malformed or tampered is dropped.
function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    return raw.slice(0, 100).flatMap((it) => {
      const id = typeof it?.id === 'string' ? it.id : '';
      const qty = clampQty(it?.qty);
      if (!/^[a-z0-9-]{1,80}$/.test(id) || !qty || seen.has(id)) return [];
      seen.add(id);
      return [{ id, qty }];
    });
  } catch (err) {
    console.warn('Order list could not be read', err); // surfaced so a bug here can't silently empty the list again
    return [];
  }
}

export function setLimits(catalog) {
  limits.clear();
  catalog.forEach((p) => limits.set(p.id, p.limit));
}
// A function declaration (hoisted), not a const arrow: read() calls this while the module is still loading.
export function limitOf(id) {
  return Math.min(CONFIG.maxQtyPerItem, limits.has(id) ? limits.get(id) : CONFIG.maxQtyPerItem);
}

function clampQty(q, id) {
  const n = Math.floor(Number(q));
  return Number.isFinite(n) ? Math.max(0, Math.min(limitOf(id), n)) : 0;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage full/blocked: keep in memory */ }
  listeners.forEach((fn) => fn(items));
}

// Keeps several open tabs in step.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) { items = read(); listeners.forEach((fn) => fn(items)); }
});

export const getItems = () => items.slice();
export const qtyOf = (id) => items.find((i) => i.id === id)?.qty || 0;
export const count = () => items.reduce((s, i) => s + i.qty, 0);
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function add(id, qty = 1) {
  const cur = qtyOf(id);
  setQty(id, cur + qty);
}

export function setQty(id, qty) {
  const q = clampQty(qty, id);
  const idx = items.findIndex((i) => i.id === id);
  if (q === 0) { if (idx >= 0) items.splice(idx, 1); }
  else if (idx >= 0) items[idx] = { id, qty: q };
  else items.push({ id, qty: q });
  save();
}

export const remove = (id) => setQty(id, 0);
export function clear() { items = []; save(); }

// Drops items that no longer exist or are sold out, and trims quantities above current
// stock. Returns how many lines were removed or reduced.
export function prune(catalog) {
  const ok = new Map(catalog.map((p) => [p.id, p]));
  let changed = 0;
  items = items.flatMap((i) => {
    const p = ok.get(i.id);
    if (!p || !p.available) { changed++; return []; }
    if (i.qty > p.limit) { changed++; return [{ id: i.id, qty: p.limit }]; }
    return [i];
  });
  if (changed) save();
  return changed;
}

// Joins the list with the catalogue. Prices always come from the catalogue, never from storage.
export function lines(catalog) {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  return items.flatMap((i) => {
    const p = byId.get(i.id);
    return p ? [{ product: p, qty: i.qty, subtotal: p.price == null ? null : p.price * i.qty }] : [];
  });
}

// Strips control characters and caps length on customer-typed text before it goes into the message.
export function cleanInput(s, max) {
  return String(s ?? '').replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}

const label = (p) => [p.brandName, p.name, p.size].filter(Boolean).join(' ');

// Builds the WhatsApp message in the shopper's current language.
export function buildMessage(catalog, details = {}) {
  const ls = lines(catalog);
  const out = [t('wa.greeting'), ''];
  ls.forEach((l, n) => {
    const price = l.subtotal == null ? t('wa.ask') : formatPrice(l.subtotal);
    out.push(`${n + 1}. ${label(l.product)} × ${l.qty} — ${price}`);
  });
  const known = ls.filter((l) => l.subtotal != null).reduce((s, l) => s + l.subtotal, 0);
  out.push('', `${t('wa.total')}: ${formatPrice(known)}${ls.some((l) => l.subtotal == null) ? ' +' : ''}`);
  const name = cleanInput(details.name, 60);
  const area = cleanInput(details.area, 160);
  const notes = cleanInput(details.notes, 300);
  if (name || area || notes) out.push('');
  if (name) out.push(`${t('wa.name')}: ${name}`);
  if (area) out.push(`${t('wa.area')}: ${area}`);
  if (notes) out.push(`${t('wa.notes')}: ${notes}`);
  return withSource(out.join('\n'));
}

// One-product "order now" message.
export function buildSingleMessage(p, qty) {
  const price = p.price == null ? t('wa.ask') : formatPrice(p.price * qty);
  return withSource(t('wa.single', { name: label(p), qty: `× ${qty} — ${price}` }));
}

/* ---------- Where the shopper came from (privacy-friendly "UTM") ---------- */
// Known channels; anything else from ?utm_source= is kept only if it's a short plain slug.
const SOURCES = { tiktok: 'TikTok', tt: 'TikTok', instagram: 'Instagram', ig: 'Instagram', facebook: 'Facebook', fb: 'Facebook',
  whatsapp: 'WhatsApp', wa: 'WhatsApp', google: 'Google', snapchat: 'Snapchat', qr: 'QR code', flyer: 'Flyer' };
const SOURCE_KEY = 'bb-src';

// First-touch for this visit: ?utm_source= / ?src= wins, else a social referrer. Session only.
export function captureSource() {
  let src = '';
  try { if (sessionStorage.getItem(SOURCE_KEY)) return; } catch { return; }
  const u = new URLSearchParams(location.search);
  const raw = (u.get('utm_source') || u.get('src') || '').toLowerCase().trim();
  if (Object.hasOwn(SOURCES, raw)) src = SOURCES[raw];
  else if (/^[a-z0-9-]{2,20}$/.test(raw)) src = raw;
  else {
    let host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* bad referrer */ }
    const m = host.match(/(tiktok|instagram|facebook|google)\./);
    if (m) src = SOURCES[m[1]];
  }
  if (src) try { sessionStorage.setItem(SOURCE_KEY, src); } catch { /* ignore */ }
}
const sourceLabel = () => { try { return sessionStorage.getItem(SOURCE_KEY) || ''; } catch { return ''; } };
const withSource = (msg) => (sourceLabel() ? `${msg}\n\n${t('wa.source')}: ${sourceLabel()}` : msg);

/* ---------- Last sent order (for the thank-you page) ---------- */
const LAST_KEY = 'bb-last-order';
// Kept in sessionStorage only: it can hold the shopper's name/area, so it dies with the tab.
export function rememberLastOrder(text, kind) {
  try { sessionStorage.setItem(LAST_KEY, JSON.stringify({ text: String(text).slice(0, 4000), kind: kind === 'single' ? 'single' : 'list', t: Date.now() })); } catch { /* ignore */ }
}
export function lastOrder() {
  try {
    const v = JSON.parse(sessionStorage.getItem(LAST_KEY) || 'null');
    return v && typeof v.text === 'string' ? v : null;
  } catch { return null; }
}

// Copies the order text; resolves true when the clipboard accepted it.
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

const digitsOnly = () => String(CONFIG.whatsappNumber || '').replace(/\D/g, '');

// Opens WhatsApp with the message. Resolves to:
//   'opened'  — WhatsApp opened in a new tab/app (this page stays)
//   'same'    — popups blocked, so this tab is navigating to WhatsApp
//   'copied' / 'manual' — no number configured: text copied (or not) and business link opened
export async function sendToWhatsApp(text) {
  const num = digitsOnly();
  if (/^\d{8,15}$/.test(num)) return openExternal(`https://wa.me/${num}?text=${encodeURIComponent(text)}`);
  const copied = await copyText(text);
  openExternal(CONFIG.whatsappLink);
  return copied ? 'copied' : 'manual';
}

// Plain chat link (contact buttons) — prefilled hello when a number is set.
export function chatUrl() {
  const num = digitsOnly();
  return /^\d{8,15}$/.test(num) ? `https://wa.me/${num}?text=${encodeURIComponent(t('wa.hello'))}` : CONFIG.whatsappLink;
}

// Opens an allow-listed WhatsApp URL in a new tab without giving it access to this page.
function openExternal(url) {
  if (!/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url)) return 'blocked';
  // No 'noopener' feature string: with it window.open always returns null, so we
  // couldn't detect a blocked popup. Sever the opener by hand instead.
  const w = window.open(url, '_blank');
  if (w) { w.opener = null; return 'opened'; }
  location.href = url; // popup blocked (some in-app browsers): navigate instead
  return 'same';
}

export { label as productLabel };
