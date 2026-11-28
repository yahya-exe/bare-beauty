// Catalogue: loads the product sheet (published Google Sheet, else data/products.csv) and
// defines the concerns and types used to filter it. Every cell is treated as untrusted text.
import { CONFIG } from './config.js';

// Shop-by-concern list, in display order. `image` is the tile photo (bundled file).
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

// Brands are whatever the sheet uses: filled in by loadCatalog as { slug: display name }.
export const BRANDS = {};

export const concernById = (id) => CONCERNS.find((c) => c.id === id) || null;
export const typeById = (id) => TYPES.find((t) => t.id === id) || null;
export const brandName = (id) => (typeof id === 'string' && Object.hasOwn(BRANDS, id) ? BRANDS[id] : '');

// Bundled photos (repo files) by name — used for the concern tiles and older products.
export const imgUrl = (name) => `assets/img/products/${name}.jpg`;
export const imgUrlSm = (name) => `assets/img/products/${name}-sm.jpg`;

/* ---------- sheet cell helpers ---------- */
  const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '').trim().slice(0, max);
export const slugify = (s) => clean(s, 120).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const fold = (s) => clean(s, 80).toLowerCase().replace(/\s+/g, ' ');

// Accepts the id, English or Arabic label (plural or singular) — "Serum", "serum", "سيروم"…
function matchType(cell) {
  const v = fold(cell).replace('moisturizer', 'moisturiser');
  return TYPES.find((t) => [t.id, t.en, t.ar, t.one.en, t.one.ar].some((x) => fold(x).replace('moisturizer', 'moisturiser') === v)) || null;
}
function matchConcern(cell) {
  const v = fold(cell);
  return CONCERNS.find((c) => [c.id, c.en, c.ar].some((x) => fold(x) === v)) || null;
}

// Turns a photo cell into {src, sm}: a bundled file name, a Google Drive share link, or a
// Google-hosted image URL. Anything else is rejected (CSP only allows these hosts).
export function photoFrom(cell) {
  const v = clean(cell, 500);
  if (!v) return null;
  if (/^[a-z0-9-]{1,80}$/.test(v)) return { src: imgUrl(v), sm: imgUrlSm(v) };
  let u;
  try { u = new URL(v); } catch { return undefined; }
  if (u.protocol !== 'https:') return undefined;
  if (u.hostname === 'drive.google.com' || u.hostname === 'docs.google.com') {
    // /file/d/<id>/view, /open?id=<id>, /uc?id=<id>
    const id = (u.pathname.match(/\/d\/([\w-]{20,})/) || [])[1] || u.searchParams.get('id');
    if (!id || !/^[\w-]{20,}$/.test(id)) return undefined;
    return { src: `https://lh3.googleusercontent.com/d/${id}=w1100`, sm: `https://lh3.googleusercontent.com/d/${id}=w520` };
  }
  if (u.hostname === 'lh3.googleusercontent.com') {
    const base = u.href.replace(/=[\w-]*$/, '');
    return { src: `${base}=w1100`, sm: `${base}=w520` };
  }
  return undefined; // undefined = "there was something, but it isn't usable"
}

/* ---------- loading ---------- */
let cache = null;
let issues = [];
let source = 'local';
export const getIssues = () => issues.slice();
export const getSource = () => source;

// Loads and validates the catalogue once per page. Resolves to a frozen product array.
export function loadCatalog({ fresh = false } = {}) {
  if (!cache || fresh) cache = fetchSheetText(fresh).then(({ text, from }) => {
    source = from;
    return buildCatalog(text);
  });
  return cache;
}

const SESSION_KEY = 'bb-sheet';
const SESSION_TTL = 3 * 60 * 1000; // re-use the sheet for 3 min while browsing between pages

async function fetchSheetText(fresh) {
  const url = CONFIG.priceSource.sheetCsvUrl;
  if (url && /^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/[\w-]+\/pub\?/.test(url)) {
    if (!fresh) {
      try {
        const hit = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
        if (hit && hit.url === url && Date.now() - hit.t < SESSION_TTL && typeof hit.text === 'string') return { text: hit.text, from: 'sheet' };
      } catch { /* storage blocked */ }
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, { credentials: 'omit', cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(timer);
      const text = res.ok ? await res.text() : '';
      // A published sheet that's been un-published returns an HTML page, not CSV.
      if (text && !/^\s*</.test(text) && parseCsv(text).length > 1) {
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ url, t: Date.now(), text })); } catch { /* full */ }
        return { text, from: 'sheet' };
      }
    } catch { /* offline / blocked — use the bundled copy */ }
  }
  const res = await fetch(CONFIG.priceSource.localCsv, { credentials: 'same-origin', cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load products (${res.status})`);
  return { text: await res.text(), from: 'local' };
}

// Parses sheet rows into products, collecting human-readable problems for the admin page.
export function buildCatalog(text) {
  issues = [];
  for (const k of Object.keys(BRANDS)) delete BRANDS[k];
  const rows = parseCsv(text.replace(/^\uFEFF/, ''));
  if (!rows.length) return Object.freeze([]);
  // Strip BOM / zero-width chars: an imported CSV can leave one stuck to the first header ("\uFEFFid")
  const head = rows[0].map((h) => fold(h.replace(/[\uFEFF\u200B-\u200D]/g, '')).replace(/[\s()]+/g, '_').replace(/_+$/, ''));
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const C = {
    id: col('id'), brand: col('brand'), name: col('name', 'product'), size: col('size'), type: col('type'),
    concerns: col('concerns', 'concern'), price: col('price_egp', 'price', 'selling_price'), stock: col('stock', 'quantity', 'qty'),
    featured: col('featured'), descEn: col('description_en', 'description'), descAr: col('description_ar'),
    ingredients: col('ingredients'), hidden: col('hidden'), available: col('available'),
    photos: head.map((h, i) => (/^photo/.test(h) ? i : -1)).filter((i) => i >= 0),
  };
  const cell = (r, i, max = 300) => (i >= 0 ? clean(r[i], max) : '');
  const seen = new Set();
  const out = [];

  rows.slice(1).forEach((r, n) => {
    const rowNo = n + 2; // as shown in the spreadsheet
    const name = cell(r, C.name, 140);
    const brand = cell(r, C.brand, 60);
    if (!name && !brand) return; // empty row
    const problems = [];
    const label = [brand, name].filter(Boolean).join(' ') || `Row ${rowNo}`;
    if (/^(yes|y|true|1|نعم)$/i.test(cell(r, C.hidden, 10))) { issues.push({ row: rowNo, label, level: 'info', problems: ['Hidden (hidden = yes)'] }); return; }
    if (!name) problems.push('Missing name');
    if (!brand) problems.push('Missing brand');

    const type = matchType(cell(r, C.type, 60));
    if (!type) problems.push(`Unknown type "${cell(r, C.type, 60)}" — use one of: ${TYPES.map((t) => t.one.en).join(', ')}`);

    const concernCells = cell(r, C.concerns, 400).split(/[,;\n،]+/).map((s) => s.trim()).filter(Boolean);
    const concerns = [];
    for (const c of concernCells) {
      const m = matchConcern(c);
      if (m) { if (!concerns.includes(m.id)) concerns.push(m.id); } else problems.push(`Unknown concern "${c}"`);
    }

    // Whole pounds: drop a 1–2 digit decimal tail, then keep digits ("1,140", "1.140", "1140 EGP").
    const priceRaw = cell(r, C.price, 40);
    const digits = priceRaw.replace(/[.,]\d{1,2}(?=\D*$)/, '').replace(/\D/g, '');
    const price = digits && Number(digits) > 0 && Number(digits) < 1e6 ? Number(digits) : null;
    if (price == null) problems.push(priceRaw ? `Price "${priceRaw}" isn't a number` : 'No price (shows "Ask for price")');

    // Stock: blank = always available; a number = how many are left (0 = sold out).
    const stockRaw = cell(r, C.stock, 20);
    let stock = null;
    if (stockRaw !== '') {
      const s = Number(stockRaw.replace(/[^\d-]/g, ''));
      if (Number.isFinite(s) && /\d/.test(stockRaw)) stock = Math.max(0, Math.floor(s));
      else problems.push(`Stock "${stockRaw}" isn't a number`);
    }
    if (C.available >= 0 && /^(no|n|false|0|sold out|لا)$/i.test(cell(r, C.available, 10))) stock = 0; // older sheets

    const photos = [];
    C.photos.forEach((i) => {
      const raw = cell(r, i, 500);
      const ph = photoFrom(raw);
      if (ph) photos.push(ph);
      else if (raw) problems.push(`Photo link not usable: ${raw.slice(0, 60)}${raw.length > 60 ? '…' : ''}`);
    });
    if (!photos.length) problems.push('No usable photo');

    let id = cell(r, C.id, 80).toLowerCase();
    if (!/^[a-z0-9-]{1,80}$/.test(id)) id = slugify([brand, name, cell(r, C.size, 20)].join(' '));
    if (!id) problems.push('Could not make an id');
    let uid = id, k = 2;
    while (seen.has(uid)) uid = `${id}-${k++}`;

    const fatal = !name || !brand || !type || !photos.length || !id;
    if (problems.length) issues.push({ row: rowNo, label, level: fatal ? 'error' : 'warn', problems });
    if (fatal) return; // not shown on the site until fixed
    seen.add(uid);

    const brandSlug = slugify(brand) || 'brand';
    if (!BRANDS[brandSlug]) BRANDS[brandSlug] = brand;
    const featured = Number(cell(r, C.featured, 6));

    out.push(Object.freeze({
      id: uid,
      row: rowNo,
      order: out.length,
      brand: brandSlug,
      brandName: BRANDS[brandSlug],
      name,
      size: cell(r, C.size, 30),
      type: type.id,
      concerns: Object.freeze(concerns),
      price,
      stock,
      available: stock == null || stock > 0,
      limit: Math.min(CONFIG.maxQtyPerItem, stock == null ? Infinity : stock),
      featured: Number.isFinite(featured) && featured > 0 ? featured : 0,
      photos: Object.freeze(photos),
      desc: Object.freeze({ en: cell(r, C.descEn, 600), ar: cell(r, C.descAr, 600) }),
      ingredients: Object.freeze(cell(r, C.ingredients, 300).split(/[,،;]+/).map((s) => s.trim()).filter(Boolean).slice(0, 12)),
    }));
  });
  return Object.freeze(out);
}

// Minimal RFC-4180 CSV reader; picks ';' when the header uses it (European Excel).
export function parseCsv(text) {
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
