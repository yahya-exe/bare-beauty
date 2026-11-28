// Shop page: concern chips, type/brand filters, search, sort, URL state and the animated grid.
import { CONCERNS, TYPES, BRANDS, concernById, typeById, brandName, imgUrlSm } from '../catalog.js';
import { L, t, tCount } from '../i18n.js';
import { h, icon, productCard, reveal, syncAddButtons, reducedMotion, openSheet, closeSheet } from '../ui.js';

const SORTS = ['featured', 'priceAsc', 'priceDesc', 'name', 'brand'];
const state = { q: '', concern: '', type: '', brand: '', sort: 'featured' };
let catalog = [];
let els = {};

export function init(c) {
  catalog = c;
  readUrl();
  els = {
    title: document.getElementById('shop-title'),
    sub: document.getElementById('shop-sub'),
    count: document.getElementById('shop-count'),
    chips: document.getElementById('concern-chips'),
    side: document.getElementById('shop-side'),
    active: document.getElementById('active-filters'),
    grid: document.getElementById('shop-grid'),
    search: document.getElementById('shop-search'),
    sort: document.getElementById('shop-sort'),
    filterBtn: document.getElementById('filter-btn'),
    sheet: document.getElementById('filter-sheet'),
  };
  wireControls();
  renderAll(false);
  document.addEventListener('langchange', () => renderAll(false));
  if (new URLSearchParams(location.search).get('focus') === 'search') els.search?.focus({ preventScroll: true });
}

/* ---------- state <-> URL (only known values are accepted) ---------- */
function readUrl() {
  const u = new URLSearchParams(location.search);
  state.q = (u.get('q') || '').slice(0, 60);
  state.concern = concernById(u.get('concern')) ? u.get('concern') : '';
  state.type = typeById(u.get('type')) ? u.get('type') : '';
  state.brand = brandName(u.get('brand') || '') ? u.get('brand') : '';
  state.sort = SORTS.includes(u.get('sort')) ? u.get('sort') : 'featured';
}
function writeUrl() {
  const u = new URLSearchParams();
  for (const k of ['concern', 'type', 'brand', 'q']) if (state[k]) u.set(k, state[k]);
  if (state.sort !== 'featured') u.set('sort', state.sort);
  const qs = u.toString();
  history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
}

/* ---------- filtering ---------- */
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

// Everything a shopper might type, in both languages.
function haystack(p) {
  const type = typeById(p.type);
  return norm([p.brandName, p.name, p.size, type?.en, type?.ar, type?.one.en, type?.one.ar,
    ...p.concerns.flatMap((id) => { const c = concernById(id); return c ? [c.en, c.ar] : []; }),
    ...(p.ingredients || [])].join(' '));
}

function matches(p, skip = '') {
  if (skip !== 'concern' && state.concern && !p.concerns.includes(state.concern)) return false;
  if (skip !== 'type' && state.type && p.type !== state.type) return false;
  if (skip !== 'brand' && state.brand && p.brand !== state.brand) return false;
  if (state.q) {
    const hay = haystack(p);
    if (!norm(state.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function sorted(list) {
  const byOrder = (a, b) => a.order - b.order;
  const price = (p) => (p.price == null ? Infinity : p.price);
  const cmp = {
    featured: (a, b) => (a.featured || 99) - (b.featured || 99) || byOrder(a, b),
    priceAsc: (a, b) => price(a) - price(b) || byOrder(a, b),
    priceDesc: (a, b) => (b.price ?? -1) - (a.price ?? -1) || byOrder(a, b),
    name: (a, b) => a.name.localeCompare(b.name) || byOrder(a, b),
    brand: (a, b) => a.brandName.localeCompare(b.brandName) || a.name.localeCompare(b.name),
  }[state.sort];
  // Sold-out items sink to the bottom whatever the sort.
  return [...list].sort((a, b) => (a.available === b.available ? cmp(a, b) : a.available ? -1 : 1));
}

/* ---------- rendering ---------- */
function renderAll(animate = true) {
  const update = () => {
    renderHeading();
    renderChips();
    renderFacets();
    renderActive();
    renderGrid();
  };
  if (animate && document.startViewTransition && !reducedMotion()) document.startViewTransition(update);
  else update();
}

function renderHeading() {
  const c = concernById(state.concern), b = brandName(state.brand), ty = typeById(state.type);
  let title = t('shop.title'), sub = t('shop.sub');
  if (c && !b && !ty) { title = L(c); sub = t('home.concernsSub'); }
  else if (b && !c && !ty) { title = b; sub = ''; }
  else if (ty && !c && !b) { title = L(ty); sub = ''; }
  else if (c || b || ty) { title = [c && L(c), ty && L(ty), b].filter(Boolean).join(' · '); sub = ''; }
  els.title.textContent = title;
  els.sub.textContent = sub;
  els.sub.hidden = !sub;
  document.title = `${title} — Bare Beauty`;
}

// The signature "shop by concern" chip row with photo thumbnails.
function renderChips() {
  const chip = (id, label, img) => h('button', {
    class: 'chip', type: 'button', 'aria-pressed': String(state.concern === id),
    onclick: () => set('concern', state.concern === id && id ? '' : id),
  }, img ? h('img', { src: imgUrlSm(img), alt: '', width: 32, height: 32, loading: 'lazy' }) : icon('sparkle'), h('span', { text: label }));
  els.chips.replaceChildren(chip('', t('shop.all')), ...CONCERNS.map((c) => chip(c.id, L(c), c.image)));
  // Keep the active chip in view (scrolling only the row, never the page).
  const active = els.chips.querySelector('[aria-pressed="true"]');
  if (active && state.concern) {
    const row = els.chips, r = row.getBoundingClientRect(), a = active.getBoundingClientRect();
    const delta = a.left + a.width / 2 - (r.left + r.width / 2);
    row.scrollBy({ left: delta, behavior: 'auto' });
  }
}

// Type + brand facets (sidebar on desktop, inside the sheet on mobile) with live counts.
function facets() {
  const block = (key, title, options) => h('fieldset', { class: 'facet' },
    h('legend', { class: 'facet-title', text: title }),
    h('ul', {}, options.map(([id, label]) => {
      const n = catalog.filter((p) => matches(p, key) && (id === '' || (key === 'type' ? p.type === id : key === 'brand' ? p.brand === id : p.concerns.includes(id)))).length;
      return h('li', {}, h('button', {
        class: 'facet-opt', type: 'button', 'aria-pressed': String(state[key] === id), disabled: n === 0 && state[key] !== id,
        onclick: () => set(key, state[key] === id && id ? '' : id),
      }, h('span', { class: 'facet-dot' }), h('span', { class: 'facet-label', text: label }), h('span', { class: 'facet-n tnum', text: String(n) })));
    })));
  const brands = Object.entries(BRANDS).sort((a, b) => a[1].localeCompare(b[1]));
  return [
    block('concern', t('shop.concern'), [['', t('shop.all')], ...CONCERNS.map((c) => [c.id, L(c)])]),
    block('type', t('shop.type'), [['', t('shop.all')], ...TYPES.map((x) => [x.id, L(x)])]),
    block('brand', t('shop.brand'), [['', t('shop.all')], ...brands]),
  ];
}
function renderFacets() {
  els.side.replaceChildren(...facets().slice(1)); // desktop: concern lives in the chip row above
  const body = els.sheet.querySelector('.sheet-body');
  body.replaceChildren(...facets());
  const n = catalog.filter((p) => matches(p)).length;
  els.sheet.querySelector('[data-apply]').textContent = t('shop.showResults', { n });
  const active = ['concern', 'type', 'brand'].filter((k) => state[k]).length;
  els.filterBtn.querySelector('.filter-n').textContent = active ? String(active) : '';
}

// Removable pills for each active filter.
function renderActive() {
  const pills = [];
  const pill = (label, key) => pills.push(h('button', { class: 'pill', type: 'button', onclick: () => set(key, '') },
    h('span', { text: label }), icon('close')));
  if (state.concern) pill(L(concernById(state.concern)), 'concern');
  if (state.type) pill(L(typeById(state.type)), 'type');
  if (state.brand) pill(brandName(state.brand), 'brand');
  if (state.q) pill(`“${state.q}”`, 'q');
  if (pills.length > 1) pills.push(h('button', { class: 'link-btn', type: 'button', onclick: clearAll, text: t('shop.clear') }));
  els.active.replaceChildren(...pills);
  els.active.hidden = !pills.length;
}

function renderGrid() {
  const list = sorted(catalog.filter((p) => matches(p)));
  els.count.textContent = tCount('shop.results', list.length);
  if (!list.length) {
    els.grid.replaceChildren(h('div', { class: 'empty' },
      h('div', { class: 'empty-mark' }, icon('search')),
      h('p', { class: 'empty-title', text: t('shop.emptyTitle') }),
      h('p', { class: 'muted', text: t('shop.emptySub') }),
      h('button', { class: 'btn btn-dark', type: 'button', onclick: clearAll, text: t('shop.emptyCta') })));
    return;
  }
  els.grid.replaceChildren(...list.map((p, i) => {
    const card = productCard(p, { eager: i < 4 });
    card.style.setProperty('view-transition-name', `card-${p.id}`); // lets cards glide when filters change
    return card;
  }));
  syncAddButtons(els.grid);
  reveal(els.grid);
}

/* ---------- controls ---------- */
function set(key, value) {
  state[key] = value;
  if (key === 'q' && els.search.value !== value) els.search.value = value;
  writeUrl();
  renderAll(true);
}
function clearAll() {
  Object.assign(state, { q: '', concern: '', type: '', brand: '' });
  els.search.value = '';
  writeUrl();
  renderAll(true);
}

function wireControls() {
  els.search.value = state.q;
  let timer;
  els.search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = els.search.value.slice(0, 60).trim(); writeUrl(); renderAll(false); }, 140);
  });
  els.search.closest('form')?.addEventListener('submit', (e) => { e.preventDefault(); els.search.blur(); });

  els.sort.value = state.sort;
  els.sort.addEventListener('change', () => set('sort', SORTS.includes(els.sort.value) ? els.sort.value : 'featured'));

  els.filterBtn.addEventListener('click', () => openSheet(els.sheet));
  els.sheet.addEventListener('click', (e) => { if (e.target === els.sheet) closeSheet(els.sheet); });
  els.sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(els.sheet); });
  els.sheet.querySelectorAll('[data-close], [data-apply]').forEach((b) => b.addEventListener('click', () => closeSheet(els.sheet)));
  els.sheet.querySelector('[data-clear]').addEventListener('click', clearAll);
}
