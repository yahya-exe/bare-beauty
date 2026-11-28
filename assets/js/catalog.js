// Catalogue: loads products + prices, and defines the concerns, types and brands used to filter them.
import { CONFIG } from './config.js';

// Shop-by-concern list, in display order. `image` is the tile photo.
export const CONCERNS = [
  { id: 'acne', en: 'Acne & blemishes', ar: 'الحبوب والشوائب', image: 'purito-azelaic-10-1' },
  { id: 'dark-spots', en: 'Dark spots', ar: 'البقع الداكنة', image: 'medicube-kojic-toner-1' },
  { id: 'dryness', en: 'Dryness & barrier', ar: 'الجفاف وحاجز البشرة', image: 'iunik-beta-glucan-1' },
  { id: 'anti-aging', en: 'Fine lines & firming', ar: 'الخطوط الرفيعة والشد', image: 'numbuzin-no9-eye-cream-1' },
  { id: 'redness', en: 'Redness & sensitivity', ar: 'الاحمرار والحساسية', image: 'anua-azelaic-10-1' },
  { id: 'pores', en: 'Pores & blackheads', ar: 'المسام والرؤوس السوداء', image: 'jumiso-blackhead-kit-1' },
  { id: 'dullness', en: 'Dullness & glow', ar: 'البهتان والإشراقة', image: 'arencia-vitamin-c-30-1' },
  { id: 'dark-circles', en: 'Dark circles & eyes', ar: 'الهالات ومحيط العين', image: 'marymay-txa-eye-cream-1' },
  { id: 'sun', en: 'Sun protection', ar: 'الحماية من الشمس', image: 'farmstay-sun-cream-1' },
  { id: 'hair', en: 'Frizz & damaged hair', ar: 'الشعر التالف والهيشان', image: 'fino-hair-mask-1' },
];

// Product types (the "type of skincare" filter), in routine order.
export const TYPES = [
  { id: 'cleanser', en: 'Cleansers', ar: 'غسول ومنظفات', one: { en: 'Cleanser', ar: 'غسول' } },
  { id: 'toner', en: 'Toners', ar: 'تونر', one: { en: 'Toner', ar: 'تونر' } },
  { id: 'serum', en: 'Serums & boosters', ar: 'سيروم وبوستر', one: { en: 'Serum', ar: 'سيروم' } },
  { id: 'moisturizer', en: 'Moisturisers', ar: 'مرطبات', one: { en: 'Moisturiser', ar: 'مرطب' } },
  { id: 'eye', en: 'Eye care', ar: 'العناية بالعين', one: { en: 'Eye care', ar: 'عناية بالعين' } },
  { id: 'sun', en: 'Sunscreen', ar: 'واقي شمس', one: { en: 'Sunscreen', ar: 'واقي شمس' } },
  { id: 'set', en: 'Sets & kits', ar: 'مجموعات', one: { en: 'Set', ar: 'مجموعة' } },
  { id: 'hair', en: 'Hair care', ar: 'العناية بالشعر', one: { en: 'Hair care', ar: 'عناية بالشعر' } },
];

// Brand display names (brand names are not translated).
export const BRANDS = {
  anua: 'Anua', arencia: 'Arencia', axisy: 'AXIS-Y', celimax: 'celimax', cosrx: 'COSRX',
  dralthea: 'Dr.Althea', epii: 'epii', farmstay: 'Farmstay', fino: 'Fino', iunik: 'iUNIK',
  jumiso: 'Jumiso', marymay: 'Mary&May', medicube: 'medicube', numbuzin: 'numbuzin',
  purito: 'Purito', skin1004: 'SKIN1004', tirtir: 'TIRTIR',
};

export const concernById = (id) => CONCERNS.find((c) => c.id === id) || null;
export const typeById = (id) => TYPES.find((t) => t.id === id) || null;
export const brandName = (id) => (Object.hasOwn(BRANDS, id) ? BRANDS[id] : '');

// Image URL helpers — names come from products.json, never from the URL bar.
export const imgUrl = (name) => `assets/img/products/${name}.jpg`;
export const imgUrlSm = (name) => `assets/img/products/${name}-sm.jpg`;

let cache = null;

// Loads products.json once and merges in prices. Resolves to a frozen array.
export function loadCatalog() {
  if (!cache) cache = Promise.all([fetchJson('data/products.json'), loadPrices()]).then(([data, prices]) => {
    const list = Array.isArray(data?.products) ? data.products : [];
    return Object.freeze(list.filter(isValidProduct).map((p, i) => {
      const pr = prices.get(p.id);
      return Object.freeze({
        ...p,
        order: i,
        price: pr ? pr.price : null,          // null => "price on request"
        available: pr ? pr.available : true,
        brandName: brandName(p.brand),
      });
    }));
  });
  return cache;
}

// Rejects malformed entries so one bad edit can't break the whole shop.
function isValidProduct(p) {
  return p && typeof p.id === 'string' && /^[a-z0-9-]{1,80}$/.test(p.id)
    && typeof p.name === 'string' && Object.hasOwn(BRANDS, p.brand)
    && typeById(p.type) && Array.isArray(p.images) && p.images.length > 0
    && p.images.every((n) => typeof n === 'string' && /^[a-z0-9-]{1,80}$/.test(n));
}

async function fetchJson(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return res.json();
}

// Prices: the Google Sheet if configured (and reachable), else the bundled CSV.
async function loadPrices() {
  const { sheetCsvUrl, localCsv } = CONFIG.priceSource;
  // Only ever fetch a published Google Sheet; anything else in config is ignored.
  if (sheetCsvUrl && /^https:\/\/docs\.google\.com\/spreadsheets\//.test(sheetCsvUrl)) {
    try {
      const res = await fetch(sheetCsvUrl, { credentials: 'omit', cache: 'no-cache' });
      if (res.ok) {
        const map = parsePrices(await res.text());
        if (map.size) return map;
      }
    } catch { /* offline or sheet unpublished — fall back to the local file */ }
  }
  try {
    const res = await fetch(localCsv, { credentials: 'same-origin', cache: 'no-cache' });
    return res.ok ? parsePrices(await res.text()) : new Map();
  } catch {
    return new Map();
  }
}

// Parses the price sheet. Tolerates Excel quirks: BOM, ';' delimiters, quoted cells, "1,140 EGP".
export function parsePrices(text) {
  const map = new Map();
  const rows = parseCsv(text.replace(/^﻿/, ''));
  if (!rows.length) return map;
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const iId = col('id'), iPrice = col('price_egp', 'price', 'selling price'), iAvail = col('available', 'in stock');
  if (iId < 0 || iPrice < 0) return map;
  for (const r of rows.slice(1)) {
    const id = (r[iId] || '').trim();
    if (!/^[a-z0-9-]{1,80}$/.test(id)) continue;
    // Whole pounds only. Drop a real decimal tail ("1140.00", "1140,5"), then keep digits —
    // so "1,140", "1.140" (European Excel) and "1140 EGP" all read as 1140.
    const raw = (r[iPrice] || '').trim().replace(/[.,]\d{1,2}(?=\D*$)/, '');
    const digits = raw.replace(/\D/g, '');
    const price = digits ? Number(digits) : NaN;
    const avail = iAvail < 0 ? 'yes' : (r[iAvail] || '').trim().toLowerCase();
    map.set(id, {
      price: Number.isFinite(price) && price > 0 && price < 1e6 ? price : null,
      available: !['no', 'n', 'false', '0', 'sold out', 'لا'].includes(avail),
    });
  }
  return map;
}

// Minimal RFC-4180 CSV reader; picks ';' when the header uses it (European Excel).
function parseCsv(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  return rows;
}
