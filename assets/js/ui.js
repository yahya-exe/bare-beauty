// Shared UI: DOM helper, icons, site shell (header/menu/footer/order drawer), cards, toasts and motion.
import { CONFIG } from './config.js';
import { t, L, tCount, getLang, setLang, formatPrice, applyI18n } from './i18n.js';
import { CONCERNS, TYPES, BRANDS, imgUrlSm, typeById } from './catalog.js';
import * as order from './order.js';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tiny element builder. Text is always set via textContent — no HTML strings, so no injection.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style') Object.entries(v).forEach(([p, val]) => el.style.setProperty(p, val));
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Stroke icon set (24px grid). Arrow-like icons flip in RTL via the .flip-rtl class.
const ICONS = {
  bag: ['M5.5 8h13l-1.1 12.1a1 1 0 0 1-1 .9H7.6a1 1 0 0 1-1-.9L5.5 8Z', 'M9 10V7a3 3 0 0 1 6 0v3'],
  search: ['M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z', 'm21 21-5.2-5.2'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h10'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  arrow: ['M4 12h15', 'M13 6l6 6-6 6'],
  chevron: ['m6 9 6 6 6-6'],
  filter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 12.1a1 1 0 0 0 1 .9h8a1 1 0 0 0 1-.9L18 7', 'M9 7V4h6v3'],
  whatsapp: ['M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.6A8.4 8.4 0 1 1 20.5 11.6Z',
    'M9.1 7.9c.3-.3.8-.3 1 .1l.8 1.6c.1.3.1.6-.1.8l-.6.6a6 6 0 0 0 2.8 2.8l.6-.6c.2-.2.5-.3.8-.1l1.6.8c.4.2.4.7.1 1l-.7.7c-.6.6-1.6.7-2.4.3a9.6 9.6 0 0 1-4.4-4.4c-.4-.8-.3-1.8.3-2.4l.2-.2Z'],
  tiktok: ['M14 3v11.6a3.6 3.6 0 1 1-3.6-3.6', 'M14 3c.4 2.7 2.4 4.6 5 4.8'],
  instagram: ['M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Z', 'M12 15.6a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z', 'M17.2 6.8h.01'],
  pin: ['M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11Z', 'M12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z'],
  sparkle: ['M12 3.5 13.7 9l5.3 1.7-5.3 1.8L12 18l-1.7-5.5L5 10.7 10.3 9 12 3.5Z'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  drop: ['M12 3.5s6 6.4 6 10.9a6 6 0 0 1-12 0c0-4.5 6-10.9 6-10.9Z'],
  heart: ['M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z'],
  leaf: ['M5 19C5 10.7 10.7 5 19 5c0 8.3-5.7 14-14 14Z', 'M5 19l7.5-7.5'],
};
const SVGNS = 'http://www.w3.org/2000/svg';
export function icon(name, cls = '') {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  s.setAttribute('class', `icon icon-${name} ${cls}`.trim());
  for (const d of ICONS[name] || []) {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    s.append(p);
  }
  return s;
}

/* ---------- Toasts ---------- */
let toastWrap;
export function toast(msg, kind = 'info') {
  if (!toastWrap) document.body.append(toastWrap = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }));
  const el = h('div', { class: `toast toast-${kind}` }, icon(kind === 'ok' ? 'check' : 'sparkle'), h('span', { text: msg }));
  toastWrap.append(el);
  void el.offsetWidth; // commit start state so the entrance transitions
  el.classList.add('is-in');
  setTimeout(() => {
    el.classList.remove('is-in');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 600); // safety if transitionend never fires
  }, 3200);
}

/* ---------- Scroll reveal ---------- */
let revealIO;
// Fades/slides in [data-reveal] elements once as they enter the viewport. Children of
// [data-stagger] get an increasing --i so they cascade.
export function reveal(root = document) {
  root.querySelectorAll('[data-stagger]').forEach((wrap) => {
    [...wrap.children].forEach((c, i) => { c.style.setProperty('--i', String(Math.min(i, 12))); c.setAttribute('data-reveal', c.getAttribute('data-reveal') || ''); });
  });
  const els = root.querySelectorAll('[data-reveal]:not(.is-in)');
  if (reducedMotion() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  revealIO ||= new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => revealIO.observe(e));
}

/* ---------- Shell: header, menus, footer, order drawer ---------- */
// Clean URLs (Cloudflare serves /shop from shop.html; linking to .html would cost a redirect)
const page = (name, query) => `${name}${query ? '?' + new URLSearchParams(query) : ''}`;

let catalogRef = [];
let buildShell = () => {};
// Called once products load: brands (for the menus), prices and stock come from the sheet.
export const setCatalog = (c) => { catalogRef = c; order.setLimits(c); buildShell(); renderDrawer(); };

// Builds the header/menu/footer/drawer once and keeps their labels in sync with the language.
export function renderShell() {
  const headerHost = document.getElementById('site-header');
  const footerHost = document.getElementById('site-footer');
  const build = buildShell = () => {
    headerHost?.replaceChildren(...buildHeader());
    footerHost?.replaceChildren(buildFooter());
    document.getElementById('menu-dialog')?.remove();
    document.body.append(buildMenu());
    updateBag();
  };
  build();
  buildDrawer();
  document.addEventListener('langchange', () => { build(); renderDrawer(); });
  order.subscribe(() => { updateBag(); renderDrawer(); syncAddButtons(); });
  watchHeaderScroll();
}

function buildHeader() {
  const current = document.body.dataset.page;
  const navLink = (key, href, pageName) => h('a', { class: 'nav-link', href, 'aria-current': current === pageName ? 'page' : null, text: t(key) });
  const mega = h('div', { class: 'mega', id: 'mega' },
    h('div', { class: 'mega-inner container' },
      megaCol(t('shop.concern'), CONCERNS.map((c) => [L(c), page('shop', { concern: c.id })])),
      megaCol(t('shop.type'), TYPES.map((x) => [L(x), page('shop', { type: x.id })])),
      megaCol(t('shop.brand'), Object.entries(BRANDS).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => [n, page('shop', { brand: id })]), 'mega-brands'),
      h('a', { class: 'mega-feature', href: page('shop') },
        h('img', { src: imgUrlSm('tirtir-milk-toner-1'), alt: '', loading: 'lazy', width: 260, height: 390 }),
        h('span', { class: 'mega-feature-label' }, t('nav.shop'), icon('arrow', 'flip-rtl')))));
  const shopTrigger = h('button', { class: 'nav-link nav-shop', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'mega' }, t('nav.shop'), icon('chevron'));
  const navWrap = h('div', { class: 'nav-shop-wrap' }, shopTrigger, mega);
  setupMega(navWrap, shopTrigger);

  return [
    h('a', { class: 'skip-link', href: '#main', text: t('nav.skip') }),
    h('div', { class: 'announce' }, h('p', {}, icon('whatsapp'), h('span', { text: t('announce') }))),
    h('header', { class: 'site-header' },
      h('div', { class: 'header-inner container' },
        h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': t('nav.menu'), onclick: openMenu }, icon('menu')),
        h('a', { class: 'logo', href: './', 'aria-label': `${CONFIG.brandName} — ${t('nav.home')}` },
          h('img', { class: 'logo-mark', src: 'assets/img/brand/monogram.png', alt: '', width: 40, height: 40 }),
          h('span', { class: 'logo-word', text: 'BARE BEAUTY' })),
        h('nav', { class: 'main-nav', 'aria-label': 'Main' },
          navWrap,
          navLink('nav.concerns', './#concerns', ''),
          navLink('nav.about', 'about', 'about'),
          navLink('nav.faq', 'faq', 'faq'),
          navLink('nav.contact', 'contact', 'contact')),
        h('div', { class: 'header-actions' },
          h('a', { class: 'icon-btn search-btn', href: page('shop', { focus: 'search' }), 'aria-label': t('shop.searchLabel') }, icon('search')),
          h('button', { class: 'lang-btn', type: 'button', lang: getLang() === 'ar' ? 'en' : 'ar', 'aria-label': t('nav.langLabel'),
            onclick: () => setLang(getLang() === 'ar' ? 'en' : 'ar') }, t('nav.lang')),
          h('button', { class: 'icon-btn bag-btn', type: 'button', 'aria-label': t('nav.order'), onclick: openDrawer },
            icon('bag'), h('span', { class: 'bag-count', 'aria-hidden': 'true' }))))),
    h('button', { class: 'order-pill', type: 'button', onclick: openDrawer, 'aria-label': t('order.open') },
      h('span', { class: 'order-pill-icon' }, icon('bag')),
      h('span', { class: 'order-pill-text' }, h('strong', { class: 'order-pill-count' }), h('span', { class: 'order-pill-total' })),
      h('span', { class: 'order-pill-cta' }, t('order.open'), icon('arrow', 'flip-rtl'))),
  ];
}

function megaCol(title, links, extra = '') {
  return h('div', { class: `mega-col ${extra}` }, h('p', { class: 'mega-title', text: title }),
    h('ul', {}, links.map(([label, href]) => h('li', {}, h('a', { href, text: label })))));
}

// Desktop "Shop" mega-menu: opens on hover (with a small close delay), click or keyboard.
function setupMega(wrap, trigger) {
  let timer;
  const set = (open) => { clearTimeout(timer); wrap.classList.toggle('is-open', open); trigger.setAttribute('aria-expanded', String(open)); };
  trigger.addEventListener('click', () => set(!wrap.classList.contains('is-open')));
  wrap.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
  wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') timer = setTimeout(() => set(false), 160); });
  wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); trigger.focus(); } });
  wrap.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget)) set(false); });
}

// Hides the header on scroll down and brings it back on scroll up; adds a shadow once scrolled.
function watchHeaderScroll() {
  let last = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const hdr = document.querySelector('.site-header');
    if (hdr) {
      document.body.classList.toggle('is-scrolled', y > 8);
      const menuOpen = document.querySelector('.nav-shop-wrap.is-open');
      document.body.classList.toggle('header-hidden', y > 260 && y > last + 4 && !menuOpen);
      if (y < last - 4 || y < 260) document.body.classList.remove('header-hidden');
    }
    last = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
}

/* Mobile menu (full-height sheet) */
function buildMenu() {
  const acc = (title, links) => h('details', { class: 'menu-acc' },
    h('summary', {}, h('span', { text: title }), icon('plus')),
    h('ul', {}, links.map(([label, href]) => h('li', {}, h('a', { href, text: label })))));
  const dlg = h('dialog', { class: 'sheet menu-sheet', id: 'menu-dialog', 'aria-label': t('nav.menu') },
    h('div', { class: 'sheet-head' },
      h('span', { class: 'logo-word', text: 'BARE BEAUTY' }),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('nav.close'), onclick: () => closeSheet(dlg) }, icon('close'))),
    h('nav', { class: 'menu-body', 'aria-label': t('nav.menu') },
      h('a', { class: 'menu-big', href: page('shop') }, t('nav.shop'), icon('arrow', 'flip-rtl')),
      acc(t('nav.concerns'), CONCERNS.map((c) => [L(c), page('shop', { concern: c.id })])),
      acc(t('home.typesTitle'), TYPES.map((x) => [L(x), page('shop', { type: x.id })])),
      acc(t('nav.brands'), Object.entries(BRANDS).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => [n, page('shop', { brand: id })])),
      h('a', { class: 'menu-link', href: 'about', text: t('nav.about') }),
      h('a', { class: 'menu-link', href: 'faq', text: t('nav.faq') }),
      h('a', { class: 'menu-link', href: 'contact', text: t('nav.contact') })),
    h('div', { class: 'menu-foot' },
      h('a', { class: 'btn btn-wa', href: order.chatUrl(), target: '_blank', rel: 'noopener noreferrer' }, icon('whatsapp'), t('footer.chat')),
      h('button', { class: 'lang-btn lang-btn-lg', type: 'button', lang: getLang() === 'ar' ? 'en' : 'ar',
        onclick: () => { closeSheet(dlg); setLang(getLang() === 'ar' ? 'en' : 'ar'); } }, t('nav.lang'))));
  wireSheet(dlg);
  return dlg;
}
const openMenu = () => openSheet(document.getElementById('menu-dialog'));

/* Sheets: <dialog> gives focus trapping + Escape for free; we add enter/exit motion. */
function wireSheet(dlg) {
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(dlg); }); // backdrop click
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(dlg); });   // Escape
}
export function openSheet(dlg) {
  if (!dlg || dlg.open) return;
  dlg.showModal();
  document.documentElement.classList.add('sheet-open');
  void dlg.offsetWidth; // commit the off-screen start position so the slide-in transitions
  dlg.classList.add('is-open');
}
export function closeSheet(dlg) {
  if (!dlg?.open) return;
  dlg.classList.remove('is-open');
  const done = () => { dlg.close(); if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('sheet-open'); };
  if (reducedMotion()) return done();
  let finished = false;
  const finish = () => { if (!finished) { finished = true; done(); } };
  dlg.addEventListener('transitionend', (e) => { if (e.target === dlg) finish(); }, { once: true });
  setTimeout(finish, 450);
}

/* ---------- Order drawer ---------- */
let drawer, drawerBody, drawerFoot;
const details = { name: '', area: '', notes: '' }; // kept in memory only — never stored

function buildDrawer() {
  drawer = h('dialog', { class: 'sheet drawer', id: 'order-dialog', 'aria-labelledby': 'order-title' });
  drawerBody = h('div', { class: 'drawer-body' });
  drawerFoot = h('div', { class: 'drawer-foot' });
  drawer.append(
    h('div', { class: 'sheet-head' },
      h('h2', { id: 'order-title', class: 'drawer-title' }),
      h('button', { class: 'icon-btn', type: 'button', 'data-close': '', onclick: () => closeSheet(drawer) }, icon('close'))),
    drawerBody, drawerFoot);
  wireSheet(drawer);
  document.body.append(drawer);
  renderDrawer();
}
export const openDrawer = () => { renderDrawer(); openSheet(drawer); };

function renderDrawer() {
  if (!drawer) return;
  drawer.querySelector('#order-title').textContent = t('order.title');
  drawer.querySelector('[data-close]').setAttribute('aria-label', t('nav.close'));
  const ls = order.lines(catalogRef);
  if (!ls.length) {
    drawerBody.replaceChildren(h('div', { class: 'drawer-empty' },
      h('div', { class: 'empty-mark' }, icon('bag')),
      h('p', { class: 'drawer-empty-title', text: t('order.empty') }),
      h('p', { class: 'muted', text: t('order.emptySub') }),
      h('a', { class: 'btn btn-dark', href: page('shop') }, t('order.browse'), icon('arrow', 'flip-rtl'))));
    drawerFoot.replaceChildren();
    drawerFoot.hidden = true;
    return;
  }
  drawerFoot.hidden = false;
  const list = h('ul', { class: 'order-lines' }, ls.map(({ product: p, qty, subtotal }) =>
    h('li', { class: 'order-line', dataset: { id: p.id } },
      h('a', { class: 'order-line-img', href: page('product', { id: p.id }) }, h('img', { src: p.photos[0].sm, alt: '', width: 72, height: 90, loading: 'lazy' })),
      h('div', { class: 'order-line-info' },
        h('p', { class: 'eyebrow-sm', text: p.brandName }),
        h('a', { class: 'order-line-name', href: page('product', { id: p.id }), text: p.name }),
        h('p', { class: 'muted small', text: [p.size, subtotal == null ? t('card.priceOnRequest') : formatPrice(p.price)].filter(Boolean).join(' · ') }),
        h('div', { class: 'order-line-row' },
          stepper(p, qty, 'sm'),
          h('button', { class: 'icon-btn icon-btn-sm', type: 'button', 'aria-label': t('order.remove', { name: p.name }), onclick: () => order.remove(p.id) }, icon('trash')))),
      h('p', { class: 'order-line-sub', text: subtotal == null ? '' : formatPrice(subtotal) }))));

  const field = (key, max, ph, multiline) => {
    const id = `od-${key}`;
    const input = h(multiline ? 'textarea' : 'input', {
      id, name: key, maxlength: max, placeholder: t(ph), autocomplete: key === 'name' ? 'given-name' : key === 'area' ? 'street-address' : 'off',
      rows: multiline ? 2 : null, type: multiline ? null : 'text',
      oninput: (e) => { details[key] = e.target.value.slice(0, max); },
    });
    input.value = details[key];
    return h('div', { class: 'field' }, h('label', { for: id, text: t(`order.${key}`) }), input);
  };
  drawerBody.replaceChildren(list,
    h('details', { class: 'order-details', open: !!(details.name || details.area || details.notes) },
      h('summary', {}, h('span', { text: t('order.details') }), icon('plus')),
      field('name', 60, 'order.namePh'), field('area', 160, 'order.areaPh'), field('notes', 300, 'order.notesPh', true)),
    h('button', { class: 'link-btn', type: 'button', onclick: () => order.clear() }, t('order.clear')));

  const known = ls.reduce((s, l) => s + (l.subtotal || 0), 0);
  const missing = ls.some((l) => l.subtotal == null);
  // replaceChildren() would print a null as the text "null", so drop empty slots first
  drawerFoot.replaceChildren(...[
    h('div', { class: 'drawer-total' },
      h('span', {}, t('order.total'), h('small', { class: 'muted', text: ` · ${tCount('order.items', order.count())}` })),
      h('strong', { class: 'tnum', text: formatPrice(known) + (missing ? ' +' : '') })),
    missing ? h('p', { class: 'muted small', text: t('order.priceNote') }) : null,
    h('div', { class: 'form-error', id: 'order-error', role: 'alert', hidden: true }),
    h('button', { class: 'btn btn-wa btn-block', type: 'button', onclick: (e) => sendOrder(e.currentTarget) }, icon('whatsapp'), t('order.send')),
    h('p', { class: 'drawer-help muted small' }, t('order.help'), ' ', t('order.consent'), ' ',
      h('a', { href: 'privacy', class: 'inline-link', text: t('order.privacyLink') }))].filter(Boolean));
}

// Shows an inline error in the drawer; with `copyTextValue`, adds a "Copy order" fallback button.
function showOrderError(msg, copyTextValue) {
  const box = document.getElementById('order-error');
  if (!box) return;
  const copyBtn = copyTextValue ? h('button', {
    class: 'btn btn-outline btn-sm', type: 'button',
    onclick: async (e) => { if (await order.copyText(copyTextValue)) { e.currentTarget.textContent = t('order.copiedBtn'); } },
  }, t('order.copy')) : null;
  box.replaceChildren(...[icon('sparkle'), h('p', { text: msg }), copyBtn].filter(Boolean));
  box.hidden = false;
  if (!reducedMotion()) box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 });
}

// Sends the list to WhatsApp, then moves this tab to the thank-you page (success state).
async function sendOrder(btn) {
  if (!order.lines(catalogRef).length) { showOrderError(t('order.emptyErr')); return; }
  const text = order.buildMessage(catalogRef, details);
  order.rememberLastOrder(text, 'list');
  btn?.classList.add('is-sending');
  const result = await order.sendToWhatsApp(text);
  btn?.classList.remove('is-sending');
  afterSend(result, text);
}

// Shared by the drawer and the product page's "Order now".
export function afterSend(result, text) {
  if (result === 'opened' || result === 'copied') { location.href = 'thanks'; return; }
  if (result === 'same') return; // this tab is already on its way to WhatsApp
  showOrderError(t('order.blocked'), text); // 'manual' / 'blocked': WhatsApp couldn't open
  toast(t('order.blocked'));
}

// Keeps the header count, the floating pill and their little "bump" animation current.
function updateBag() {
  const n = order.count();
  const known = order.lines(catalogRef).reduce((s, l) => s + (l.subtotal || 0), 0);
  document.querySelectorAll('.bag-count').forEach((el) => { el.textContent = n ? String(n) : ''; el.classList.toggle('has-items', n > 0); });
  const pill = document.querySelector('.order-pill');
  if (pill) {
    pill.classList.toggle('is-visible', n > 0);
    pill.querySelector('.order-pill-count').textContent = tCount('order.items', n);
    pill.querySelector('.order-pill-total').textContent = known ? formatPrice(known) : '';
  }
}
export function bumpBag() {
  if (reducedMotion()) return;
  document.querySelectorAll('.bag-btn, .order-pill').forEach((el) => el.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(0.96)' }, { transform: 'scale(1)' }],
    { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }));
}

// Flies a copy of the product photo into the bag, then bumps it. Purely decorative.
export function flyToBag(fromImg) {
  if (!fromImg || reducedMotion()) { bumpBag(); return; }
  const pill = document.querySelector('.order-pill.is-visible .order-pill-icon');
  const target = pill && pill.getBoundingClientRect().width ? pill : document.querySelector('.bag-btn');
  if (!target) return;
  const a = fromImg.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (!a.width) { bumpBag(); return; }
  const ghost = h('img', { class: 'fly-ghost', src: fromImg.currentSrc || fromImg.src, alt: '' });
  const size = Math.min(a.width, 140);
  Object.assign(ghost.style, { width: `${size}px`, height: `${size * 1.25}px`, left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size * 0.625}px` });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 0.95, borderRadius: '14px' },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 60}px) scale(.55)`, opacity: 0.9, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: 0.2, borderRadius: '50%' },
  ], { duration: 720, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => { ghost.remove(); bumpBag(); }, () => ghost.remove());
}

/* ---------- Footer ---------- */
function buildFooter() {
  const year = new Date().getFullYear();
  const s = CONFIG.social;
  return h('div', { class: 'footer-inner container' },
    h('div', { class: 'footer-brand' },
      h('img', { src: 'assets/img/brand/monogram.png', alt: '', width: 64, height: 64, loading: 'lazy' }),
      h('p', { class: 'logo-word', text: 'BARE BEAUTY' }),
      h('p', { class: 'footer-tag', text: t('meta.tagline') }),
      h('p', { class: 'muted', text: t('footer.tagline') })),
    h('div', { class: 'footer-col' }, h('p', { class: 'footer-title', text: t('footer.shop') }),
      h('ul', {}, h('li', {}, h('a', { href: page('shop'), text: t('nav.shop') })),
        CONCERNS.slice(0, 5).map((c) => h('li', {}, h('a', { href: page('shop', { concern: c.id }), text: L(c) }))))),
    h('div', { class: 'footer-col' }, h('p', { class: 'footer-title', text: t('footer.help') }),
      h('ul', {}, [['nav.about', 'about'], ['nav.faq', 'faq'], ['nav.contact', 'contact'], ['footer.privacy', 'privacy']].map(([k, href]) => h('li', {}, h('a', { href, text: t(k) }))))),
    h('div', { class: 'footer-col' }, h('p', { class: 'footer-title', text: t('footer.follow') }),
      h('ul', { class: 'footer-social' },
        h('li', {}, h('a', { href: order.chatUrl(), target: '_blank', rel: 'noopener noreferrer' }, icon('whatsapp'), t('contact.whatsapp'))),
        h('li', {}, h('a', { href: s.tiktok, target: '_blank', rel: 'noopener noreferrer' }, icon('tiktok'), s.tiktokHandle)),
        h('li', {}, s.instagram
          ? h('a', { href: s.instagram, target: '_blank', rel: 'noopener noreferrer' }, icon('instagram'), s.instagramHandle || t('contact.instagram'))
          : h('span', { class: 'muted' }, icon('instagram'), t('footer.instagramSoon'))))),
    h('div', { class: 'footer-bottom' },
      h('p', { class: 'muted small', text: `© ${year} ${CONFIG.brandName}. ${t('footer.rights')}` }),
      h('p', { class: 'muted small' }, icon('pin'), L(CONFIG.city))));
}

/* ---------- Product card + quantity controls ---------- */
// Card used on home, shop and related grids.
export function productCard(p, { eager = false } = {}) {
  const href = page('product', { id: p.id });
  const type = typeById(p.type);
  const [p1, p2] = p.photos;
  const img = h('img', {
    class: 'card-img', src: p1.sm, srcset: `${p1.sm} 520w, ${p1.src} 1100w`,
    sizes: '(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 46vw', alt: `${p.brandName} ${p.name}`,
    loading: eager ? 'eager' : 'lazy', decoding: 'async', width: 520, height: 650,
  });
  const alt = p2 ? h('img', { class: 'card-img card-img-alt', src: p2.sm, alt: '', loading: 'lazy', decoding: 'async', width: 520, height: 650 }) : null;
  const media = h('a', { class: 'card-media', href, tabindex: '-1', 'aria-hidden': 'true', onclick: () => tagTransition(img) }, img, alt, stockBadge(p));
  return h('article', { class: 'card', dataset: { id: p.id } },
    media,
    h('div', { class: 'card-body' },
      h('p', { class: 'card-brand', text: p.brandName }),
      h('h3', { class: 'card-title' }, h('a', { href, onclick: () => tagTransition(img), text: p.name })),
      h('p', { class: 'card-meta', text: [p.size, type && L(type.one)].filter(Boolean).join(' · ') }),
      h('div', { class: 'card-foot' },
        h('p', { class: 'price tnum', text: p.price == null ? t('card.priceOnRequest') : formatPrice(p.price) }),
        h('div', { class: 'card-cta', dataset: { addId: p.id } }, cardCta(p)))));
}

const productById = (id) => catalogRef.find((p) => p.id === id);

// "Sold out" at 0 stock, "Only N left" at or below CONFIG.lowStockAt; nothing when stock isn't tracked.
export function stockBadge(p, cls = '') {
  if (!p.available) return h('span', { class: `badge badge-out ${cls}`, text: t('card.soldOut') });
  if (p.stock != null && p.stock <= CONFIG.lowStockAt) return h('span', { class: `badge badge-low ${cls}`, text: t('card.onlyLeft', { n: p.stock }) });
  return null;
}

// Either an "Add" button or, once in the order, a − qty + stepper.
function cardCta(p) {
  if (!p.available) return h('span', { class: 'muted small', text: t('card.soldOut') });
  const q = order.qtyOf(p.id);
  if (q > 0) return stepper(p, q, 'sm');
  return h('button', {
    class: 'add-btn', type: 'button', 'aria-label': t('card.addAria', { name: `${p.brandName} ${p.name}` }),
    onclick: (e) => {
      const card = e.currentTarget.closest('.card');
      order.add(p.id, 1);
      flyToBag(card?.querySelector('.card-img'));
    },
  }, icon('plus'), h('span', { text: t('card.add') }));
}

// Quantity stepper bound to the order store.
export function stepper(p, qty, size = '') {
  return h('div', { class: `stepper ${size ? 'stepper-' + size : ''}`, role: 'group', 'aria-label': `${t('product.qty')}: ${p.name}` },
    h('button', { type: 'button', 'aria-label': t('product.decrease'), onclick: () => order.setQty(p.id, qty - 1) }, icon('minus')),
    h('output', { class: 'tnum', 'aria-live': 'polite', text: String(qty) }),
    h('button', { type: 'button', 'aria-label': t('product.increase'), disabled: qty >= p.limit, onclick: () => order.setQty(p.id, qty + 1) }, icon('plus')));
}

// Re-renders every card's add/stepper control after the order changes.
export function syncAddButtons(root = document) {
  root.querySelectorAll('[data-add-id]').forEach((slot) => {
    const p = productById(slot.dataset.addId);
    if (!p) return;
    const hadFocus = slot.contains(document.activeElement);
    const focusedIdx = hadFocus ? [...slot.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    slot.replaceChildren(cardCta(p));
    if (hadFocus) (slot.querySelectorAll('button')[focusedIdx] || slot.querySelector('button'))?.focus();
  });
}

// Marks the clicked card image so the browser morphs it into the product page hero.
// (Clears the product-page hero too: two elements with one view-transition-name abort the transition.)
function tagTransition(img) {
  document.querySelectorAll('.vt-hero, .vt-hero-target').forEach((el) => el.classList.remove('vt-hero', 'vt-hero-target'));
  img.classList.add('vt-hero');
}
// Clears the tag when returning via back/forward cache so names stay unique.
addEventListener('pageshow', () => document.querySelectorAll('.card .vt-hero').forEach((el) => el.classList.remove('vt-hero')));

export { applyI18n, page };
