// Entry point for every page: language, shell, catalogue, then the page's own module.
import { applyI18n, t } from './i18n.js';
import { loadCatalog } from './catalog.js';
import * as order from './order.js';
import { renderShell, setCatalog, reveal, syncAddButtons, toast, h, icon } from './ui.js';

const PAGES = {
  home: () => import('./pages/home.js'),
  shop: () => import('./pages/shop.js'),
  product: () => import('./pages/product.js'),
  admin: () => import('./pages/admin.js'),
};

// Static pages link to WhatsApp via [data-wa]; point them at the configured chat.
function wireChatLinks() {
  document.querySelectorAll('a[data-wa]').forEach((a) => {
    a.href = order.chatUrl();
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
}

async function start() {
  applyI18n();
  document.documentElement.classList.remove('i18n-pending');
  renderShell();
  wireChatLinks();
  document.addEventListener('langchange', wireChatLinks);
  // Flush styles so the hero's start state is committed, then trigger the entrance.
  // (Not rAF: frames can be withheld in background tabs / some in-app browsers, leaving the hero invisible.)
  void document.body.offsetWidth;
  document.body.classList.add('is-ready');
  reveal();

  const name = document.body.dataset.page;
  let catalog;
  try {
    catalog = await loadCatalog();
  } catch (err) {
    console.error(err);
    showLoadError();
    return;
  }
  setCatalog(catalog);
  if (order.prune(catalog) > 0) toast(t('order.unavailable'));
  if (PAGES[name]) {
    const mod = await PAGES[name]();
    mod.init(catalog);
  }
  syncAddButtons();
  reveal();
}

// Friendly fallback when the product sheet can't be fetched (offline, or opened as a file://).
function showLoadError() {
  const host = document.querySelector('[data-catalog-host]');
  if (!host) return;
  host.replaceChildren(h('div', { class: 'load-error' },
    icon('sparkle'), h('p', { text: t('error.load') }),
    h('button', { class: 'btn btn-dark', type: 'button', onclick: () => location.reload() }, t('error.retry'))));
}

start();
