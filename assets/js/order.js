// The WhatsApp order list: a validated localStorage store plus the message/link builder.
import { CONFIG } from './config.js';
import { t, formatPrice } from './i18n.js';

const KEY = 'bb-order';
const listeners = new Set();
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
  } catch {
    return [];
  }
}

// Per-product caps (stock), set once the catalogue loads; the global max applies until then.
const limits = new Map();
export function setLimits(catalog) {
  limits.clear();
  catalog.forEach((p) => limits.set(p.id, p.limit));
}
export const limitOf = (id) => Math.min(CONFIG.maxQtyPerItem, limits.has(id) ? limits.get(id) : CONFIG.maxQtyPerItem);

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
  return String(s ?? '').replace(/[\u0000-\u001F\u007F​-‏‪-‮⁦-⁩]/g, ' ')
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
  return out.join('\n');
}

// One-product "order now" message.
export function buildSingleMessage(p, qty) {
  const price = p.price == null ? t('wa.ask') : formatPrice(p.price * qty);
  return t('wa.single', { name: label(p), qty: `× ${qty} — ${price}` });
}

const digitsOnly = () => String(CONFIG.whatsappNumber || '').replace(/\D/g, '');

// Opens WhatsApp with the message. Without a phone number configured, copies the
// text and opens the business link. Resolves to 'direct' | 'copied' | 'manual'.
export async function sendToWhatsApp(text) {
  const num = digitsOnly();
  if (/^\d{8,15}$/.test(num)) {
    openExternal(`https://wa.me/${num}?text=${encodeURIComponent(text)}`);
    return 'direct';
  }
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch { /* clipboard unavailable */ }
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
  if (!/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(url)) return;
  // No 'noopener' feature string: with it window.open always returns null, so we
  // couldn't detect a blocked popup. Sever the opener by hand instead.
  const w = window.open(url, '_blank');
  if (w) w.opener = null;
  else location.href = url; // popup blocked (some in-app browsers): navigate instead
}

export { label as productLabel };
