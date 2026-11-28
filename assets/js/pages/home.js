// Home page: shop-by-concern tiles, picks rail, type tiles, brand marquee and hero parallax.
import { CONCERNS, TYPES, BRANDS, imgUrlSm } from '../catalog.js';
import { L, tCount } from '../i18n.js';
import { h, icon, productCard, reveal, syncAddButtons, reducedMotion, page } from '../ui.js';

let catalog = [];

export function init(c) {
  catalog = c;
  render();
  document.addEventListener('langchange', render);
  setupRail();
  setupParallax();
}

function render() {
  const countBy = (fn) => catalog.filter(fn).length;

  fill('concern-grid', CONCERNS.map((c) => {
    const n = countBy((p) => p.concerns.includes(c.id));
    return h('a', { class: 'concern-tile', href: page('shop', { concern: c.id }) },
      h('span', { class: 'concern-img' }, h('img', { src: imgUrlSm(c.image), alt: '', loading: 'lazy', decoding: 'async', width: 520, height: 650 })),
      h('span', { class: 'concern-label' },
        h('span', { class: 'concern-name', text: L(c) }),
        h('span', { class: 'concern-count' }, tCount('home.productsCount', n), icon('arrow', 'flip-rtl'))));
  }));

  const picks = catalog.filter((p) => p.featured).sort((a, b) => a.featured - b.featured);
  fill('picks-rail', picks.map((p, i) => productCard(p, { eager: i < 2 })));

  fill('type-grid', TYPES.map((x) => h('a', { class: 'type-tile', href: page('shop', { type: x.id }) },
    h('span', { class: 'type-name', text: L(x) }),
    h('span', { class: 'type-count', text: String(countBy((p) => p.type === x.id)) }))));

  // Marquee: one real list plus an aria-hidden copy so the loop is seamless.
  const names = Object.entries(BRANDS).sort((a, b) => a[1].localeCompare(b[1]));
  const track = (hidden) => h('ul', { class: 'marquee-track', 'aria-hidden': hidden ? 'true' : null },
    names.map(([id, n]) => h('li', {}, h('a', { href: page('shop', { brand: id }), tabindex: hidden ? '-1' : null, text: n }), icon('sparkle'))));
  fill('brand-marquee', [track(false), track(true)]);

  syncAddButtons();
  reveal();
}

function fill(id, nodes) {
  const el = document.getElementById(id);
  if (el) el.replaceChildren(...nodes);
}

// Prev/next buttons for the horizontal picks rail (desktop); touch users just swipe.
function setupRail() {
  const rail = document.getElementById('picks-rail');
  const prev = document.querySelector('[data-rail-prev]');
  const next = document.querySelector('[data-rail-next]');
  if (!rail || !prev || !next) return;
  const dir = () => (document.documentElement.dir === 'rtl' ? -1 : 1);
  const step = () => Math.max(rail.clientWidth * 0.8, 260);
  prev.addEventListener('click', () => rail.scrollBy({ left: -step() * dir(), behavior: reducedMotion() ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: step() * dir(), behavior: reducedMotion() ? 'auto' : 'smooth' }));
  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth - 2;
    const x = Math.abs(rail.scrollLeft); // RTL scrollLeft is negative in modern browsers
    prev.disabled = x <= 2;
    next.disabled = x >= max;
  };
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  document.addEventListener('langchange', () => requestAnimationFrame(update));
  update();
}

// Hero product photos drift gently with scroll and pointer. Transform-only, rAF-throttled.
function setupParallax() {
  const layers = [...document.querySelectorAll('[data-depth]')];
  if (!layers.length || reducedMotion()) return;
  let px = 0, py = 0, raf = 0;
  const apply = () => {
    raf = 0;
    const sy = Math.min(scrollY, 900);
    for (const el of layers) {
      const d = Number(el.dataset.depth) || 0;
      el.style.setProperty('--px', `${px * d * 18}px`);
      el.style.setProperty('--py', `${py * d * 14 - sy * d * 0.12}px`);
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
  addEventListener('scroll', queue, { passive: true });
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      queue();
    }, { passive: true });
  }
}
