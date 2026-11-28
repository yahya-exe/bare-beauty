// Product page: swipeable gallery, details, quantity, add-to-order / order-now, related products.
import { concernById, typeById } from '../catalog.js';
import { L, t, formatPrice } from '../i18n.js';
import * as order from '../order.js';
import { h, icon, productCard, reveal, syncAddButtons, flyToBag, toast, reducedMotion, page, stockBadge, afterSend, openDrawer } from '../ui.js';

let catalog = [];
let product = null;
let qty = 1;

export function init(c) {
  catalog = c;
  const id = new URLSearchParams(location.search).get('id') || '';
  product = catalog.find((p) => p.id === id) || null; // lookup only — the raw id is never rendered
  qty = Math.max(1, Math.min(product?.limit || 1, order.qtyOf(product?.id) || 1)); // never above stock
  render();
  document.addEventListener('langchange', render);
  order.subscribe(() => { if (product) { renderBuy(); if (buybar) renderBuyBar(); } });
}

function render() {
  const host = document.getElementById('product-host');
  if (!product) {
    document.title = 'Bare Beauty';
    host.replaceChildren(h('div', { class: 'empty container' },
      h('div', { class: 'empty-mark' }, icon('search')),
      h('p', { class: 'empty-title', text: t('product.notFound') }),
      h('a', { class: 'btn btn-dark', href: page('shop') }, t('product.backToShop'), icon('arrow', 'flip-rtl'))));
    return;
  }
  const p = product;
  const type = typeById(p.type);
  document.title = `${p.brandName} ${p.name} — Bare Beauty`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', L(p.desc));

  // filter(Boolean): related() may return null, which replaceChildren would print as "null"
  host.replaceChildren(...[
    h('nav', { class: 'crumbs container', 'aria-label': 'Breadcrumb' },
      h('a', { href: './', text: t('product.home') }), h('span', { 'aria-hidden': 'true', text: '/' }),
      h('a', { href: page('shop'), text: t('nav.shop') }), h('span', { 'aria-hidden': 'true', text: '/' }),
      h('a', { href: page('shop', { brand: p.brand }), text: p.brandName })),
    h('div', { class: 'product container' },
      gallery(p),
      h('div', { class: 'product-info' },
        h('a', { class: 'product-brand', href: page('shop', { brand: p.brand }), text: p.brandName }),
        h('h1', { class: 'product-name', text: p.name }),
        h('p', { class: 'product-meta muted', text: [p.size, type && L(type.one)].filter(Boolean).join(' · ') }),
        h('div', { class: 'product-price-row' },
          h('p', { class: 'product-price tnum', text: p.price == null ? t('card.priceOnRequest') : formatPrice(p.price) }),
          stockBadge(p, 'badge-inline')),
        L(p.desc) ? h('p', { class: 'product-desc', text: L(p.desc) }) : null,
        !p.concerns.length ? null : h('div', { class: 'product-concerns' },
          h('p', { class: 'eyebrow-sm', text: t('product.goodFor') }),
          h('div', { class: 'tag-row' }, p.concerns.map((id) => {
            const c = concernById(id);
            return c ? h('a', { class: 'tag', href: page('shop', { concern: id }), text: L(c) }) : null;
          }))),
        h('div', { class: 'buy', id: 'buy' }),
        h('p', { class: 'product-note muted small' }, icon('whatsapp'), h('span', { text: t('product.note') })),
        h('div', { class: 'accordions' },
          p.ingredients?.length ? accordion(t('product.keyIngredients'), h('ul', { class: 'ingredients' }, p.ingredients.map((x) => h('li', { text: x })))) : null,
          accordion(t('product.howToUse'), h('p', { text: t(`use.${p.type}`) }), true)),
        h('a', { class: 'text-link more-from', href: page('shop', { brand: p.brand }) }, t('product.moreFrom', { b: p.brandName }), icon('arrow', 'flip-rtl')))),
    related(p)].filter(Boolean));

  renderBuy();
  wireGallery();
  watchBuyBox();
  setProductMeta(p);
  syncAddButtons();
  reveal();
}

/* ---------- sticky buy bar (phones): keeps the call-to-action on screen ---------- */
let buybar = null;
let buyIO = null;

function renderBuyBar() {
  const p = product;
  if (!buybar) {
    buybar = h('div', { class: 'buybar', role: 'region', 'aria-label': p.name, inert: true });
    document.body.append(buybar);
  }
  const inOrder = order.qtyOf(p.id);
  const cta = !p.available
    ? h('span', { class: 'badge badge-out badge-lg', text: t('card.soldOut') })
    : inOrder
      ? h('button', { class: 'btn btn-outline btn-sm', type: 'button', onclick: openDrawer }, icon('bag'), t('order.open'))
      : h('button', {
        class: 'btn btn-dark btn-sm', type: 'button',
        onclick: () => { order.setQty(p.id, qty); flyToBag(document.querySelector('.buybar-thumb')); toast(t('order.added'), 'ok'); },
      }, icon('bag'), t('product.addToOrder'));
  buybar.replaceChildren(
    h('img', { class: 'buybar-thumb', src: p.photos[0].sm, alt: '', width: 44, height: 55 }),
    h('div', { class: 'buybar-info' },
      h('p', { class: 'buybar-name', text: p.name }),
      h('p', { class: 'buybar-price tnum', text: p.price == null ? t('card.priceOnRequest') : formatPrice(p.price) })),
    cta);
}

// Shows the bar once the real buy box has scrolled up out of view; hides it again near it.
function watchBuyBox() {
  buyIO?.disconnect();
  const box = document.getElementById('buy');
  if (!box || !('IntersectionObserver' in window)) return;
  renderBuyBar();
  buyIO = new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting && e.boundingClientRect.top < 0;
    buybar.classList.toggle('is-visible', show);
    buybar.inert = !show; // hidden bar must not be reachable by keyboard
    document.body.classList.toggle('buybar-on', show);
  });
  buyIO.observe(box);
}

/* ---------- search & share previews ---------- */
// Absolute URL (social previews and Google need full addresses).
const abs = (u) => new URL(u, location.href).href;

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.setAttribute('content', content);
}

// Per-product share preview + schema.org Product data (price and stock in Google results).
function setProductMeta(p) {
  const title = `${p.brandName} ${p.name} — Bare Beauty`;
  const desc = L(p.desc) || t('footer.tagline');
  setMeta('property', 'og:type', 'product');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:image', abs(p.photos[0].src));
  setMeta('name', 'twitter:card', 'summary_large_image');
  // One canonical address per product (drops tracking params like ?utm_source=)
  const canonical = abs(`product?id=${encodeURIComponent(p.id)}`);
  setMeta('property', 'og:url', canonical);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.append(link); }
  link.href = canonical;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.brandName} ${p.name}${p.size ? ' ' + p.size : ''}`,
    sku: p.id,
    brand: { '@type': 'Brand', name: p.brandName },
    image: p.photos.map((ph) => abs(ph.src)),
    description: desc,
  };
  if (p.price != null) {
    data.offers = {
      '@type': 'Offer', priceCurrency: 'EGP', price: String(p.price), url: canonical,
      availability: p.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    };
  }
  let ld = document.getElementById('ld-product');
  if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld-product'; document.head.append(ld); }
  ld.textContent = JSON.stringify(data); // DOM text, not HTML parsing — safe from injection
}

function accordion(title, body, open = false) {
  return h('details', { class: 'acc', open },
    h('summary', {}, h('span', { text: title }), icon('plus')),
    h('div', { class: 'acc-body' }, body));
}

/* ---------- gallery ---------- */
function gallery(p) {
  const n = p.photos.length;
  return h('div', { class: 'gallery' },
    h('div', { class: 'gallery-track', tabindex: '0', 'aria-label': p.name },
      p.photos.map((ph, i) => h('figure', { class: 'gallery-slide' },
        h('img', {
          class: i === 0 ? 'vt-hero-target' : null, src: ph.src, srcset: `${ph.sm} 520w, ${ph.src} 1100w`,
          sizes: '(min-width: 900px) 50vw, 100vw', alt: n > 1 ? `${p.brandName} ${p.name} — ${t('product.photo', { i: i + 1, n })}` : `${p.brandName} ${p.name}`,
          loading: i === 0 ? 'eager' : 'lazy', fetchpriority: i === 0 ? 'high' : null, decoding: 'async', width: 1100, height: 1375,
        })))),
    n > 1 ? h('div', { class: 'gallery-thumbs' }, p.photos.map((ph, i) => h('button', {
      class: 'gallery-thumb', type: 'button', 'aria-label': t('product.photo', { i: i + 1, n }), 'aria-current': i === 0 ? 'true' : 'false', dataset: { i: String(i) },
    }, h('img', { src: ph.sm, alt: '', width: 80, height: 100, loading: 'lazy' })))) : null);
}

// Thumbnails/dots follow the swipe position, and clicking one scrolls to that slide.
function wireGallery() {
  const track = document.querySelector('.gallery-track');
  const thumbs = [...document.querySelectorAll('.gallery-thumb')];
  if (!track || !thumbs.length) return;
  const setActive = (i) => thumbs.forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
  thumbs.forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    track.children[i]?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    setActive(i);
  }));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) setActive([...track.children].indexOf(e.target)); });
  }, { root: track, threshold: [0.6] });
  [...track.children].forEach((s) => io.observe(s));
}

/* ---------- buy box ---------- */
function renderBuy() {
  const box = document.getElementById('buy');
  if (!box) return;
  const p = product;
  if (!p.available) {
    box.replaceChildren(h('p', { class: 'badge badge-out badge-lg', text: t('card.soldOut') }),
      h('a', { class: 'btn btn-outline btn-block', href: order.chatUrl(), target: '_blank', rel: 'noopener noreferrer' }, icon('whatsapp'), t('faq.moreCta')));
    return;
  }
  const inOrder = order.qtyOf(p.id);
  const stepperEl = h('div', { class: 'stepper stepper-lg', role: 'group', 'aria-label': t('product.qty') },
    h('button', { type: 'button', 'aria-label': t('product.decrease'), disabled: qty <= 1, onclick: () => { qty = Math.max(1, qty - 1); renderBuy(); } }, icon('minus')),
    h('output', { class: 'tnum', 'aria-live': 'polite', text: String(qty) }),
    h('button', { type: 'button', 'aria-label': t('product.increase'), disabled: qty >= p.limit, onclick: () => { qty = Math.min(p.limit, qty + 1); renderBuy(); } }, icon('plus')));

  const same = inOrder === qty;
  box.replaceChildren(
    h('div', { class: 'buy-row' },
      stepperEl,
      h('button', {
        class: `btn btn-dark btn-grow ${same ? 'is-done' : ''}`, type: 'button', disabled: same,
        onclick: () => {
          order.setQty(p.id, qty);
          flyToBag(document.querySelector('.gallery-slide img'));
          toast(t('order.added'), 'ok');
        },
      }, same ? icon('check') : icon('bag'), same ? t('card.inOrder') : inOrder ? t('product.update') : t('product.addToOrder'))),
    h('button', {
      class: 'btn btn-wa btn-block', type: 'button',
      onclick: async () => {
        const text = order.buildSingleMessage(p, qty);
        order.rememberLastOrder(text, 'single');
        afterSend(await order.sendToWhatsApp(text), text);
      },
    }, icon('whatsapp'), t('product.orderNow')));
}

/* ---------- related ---------- */
// Products sharing the most concerns (then same type), excluding this one.
function related(p) {
  const score = (q) => q.concerns.filter((c) => p.concerns.includes(c)).length * 2 + (q.type === p.type ? 1 : 0) + (q.brand === p.brand ? 0.5 : 0);
  const list = catalog.filter((q) => q.id !== p.id && q.available)
    .map((q) => [q, score(q)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].order - b[0].order)
    .slice(0, 8).map(([q]) => q);
  if (!list.length) return null;
  return h('section', { class: 'section related container' },
    h('div', { class: 'section-head' }, h('h2', { class: 'section-title', 'data-reveal': '', text: t('product.related') })),
    h('div', { class: 'rail', 'data-stagger': '' }, list.map((q) => productCard(q))));
}
