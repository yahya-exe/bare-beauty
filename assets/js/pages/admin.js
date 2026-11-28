// Admin page: shows where products come from, flags mistakes in the sheet, and lists every product.
import { CONFIG } from '../config.js';
import { loadCatalog, getIssues, getSource, TYPES, CONCERNS, typeById } from '../catalog.js';
import { formatPrice } from '../i18n.js';
import { h, icon, setCatalog, stockBadge, page } from '../ui.js';
import { copyText } from '../order.js';

let catalog = [];

export function init(c) {
  catalog = c;
  render();
}

// Re-fetches the sheet, skipping the 3-minute browsing cache.
async function refresh(btn) {
  btn.disabled = true;
  btn.textContent = 'Checking…';
  try {
    catalog = await loadCatalog({ fresh: true });
    setCatalog(catalog);
  } finally {
    render();
  }
}

function render() {
  const host = document.getElementById('admin-host');
  const issues = getIssues();
  const errors = issues.filter((i) => i.level === 'error');
  const warns = issues.filter((i) => i.level === 'warn');
  const hidden = issues.filter((i) => i.level === 'info');
  const live = getSource() === 'sheet';
  const soldOut = catalog.filter((p) => !p.available).length;
  const low = catalog.filter((p) => p.available && p.stock != null && p.stock <= CONFIG.lowStockAt).length;
  const ext = (href, label, ic, cls = 'btn btn-outline') => (href
    ? h('a', { class: cls, href, target: '_blank', rel: 'noopener noreferrer' }, icon(ic), label)
    : h('span', { class: `${cls} is-disabled`, title: 'Not set up yet — add the link in assets/js/config.js' }, icon(ic), label));
  const refreshBtn = h('button', { class: 'btn btn-dark', type: 'button', onclick: (e) => refresh(e.currentTarget) }, icon('sparkle'), 'Check sheet again');

  host.replaceChildren(
    h('section', { class: 'admin-status' },
      h('div', { class: `admin-source ${live ? 'is-live' : ''}` },
        h('span', { class: 'admin-dot' }),
        h('div', {},
          h('strong', { text: live ? 'Connected to the Google Sheet' : 'Using the built-in product file' }),
          h('p', { class: 'muted small', text: live
            ? 'Changes in the sheet appear on the site within about 5 minutes.'
            : CONFIG.priceSource.sheetCsvUrl ? 'The sheet could not be reached, so the built-in copy is showing.' : 'No sheet is connected yet.' }))),
      h('div', { class: 'admin-stats' },
        stat(catalog.length, 'products live'), stat(soldOut, 'sold out'), stat(low, `running low (${CONFIG.lowStockAt} or less)`),
        stat(errors.length, 'rows not showing', errors.length ? 'is-bad' : ''))),
    h('div', { class: 'admin-actions' },
      ext(CONFIG.sheetEditUrl, 'Edit products sheet', 'filter', 'btn btn-wa'),
      ext(CONFIG.photosFolderUrl, 'Open photos folder', 'sparkle'),
      refreshBtn,
      h('a', { class: 'btn btn-outline', href: page('shop') }, icon('bag'), 'View shop')),

    sourceLinks(),

    issues.length ? h('section', { class: 'admin-card' },
      h('h2', { text: errors.length ? 'Fix these rows' : 'Things to check' }),
      h('ul', { class: 'admin-issues' }, [...errors, ...warns, ...hidden].map((i) => h('li', { class: `issue issue-${i.level}` },
        h('span', { class: 'issue-row', text: `Row ${i.row}` }),
        h('div', {},
          h('strong', { text: i.label }),
          h('p', { class: 'small', text: i.level === 'error' ? `Not on the site: ${i.problems.join(' · ')}` : i.problems.join(' · ') })))))) :
      h('section', { class: 'admin-card admin-ok' }, icon('check'), h('p', { text: 'Every row in the sheet looks good.' })),

    h('section', { class: 'admin-card' },
      h('h2', { text: 'How to…' }),
      h('div', { class: 'admin-howto' },
        howto('Change a price', ['Edit the number in the price_egp column. "1140", "1,140" and "1140 EGP" all work.']),
        howto('Update stock', ['Type how many you have in the stock column.', 'Put 0 when it sells out — the site shows "Sold out" and stops orders.', 'Leave it empty if you don\'t want to track stock.']),
        howto('Add a product', ['Add a new row at the bottom.', 'Fill in brand, name, type, price and stock (size, concerns and descriptions are optional but help a lot).', 'Leave id empty — it is made automatically.', 'Add at least one photo (see below).']),
        howto('Add photos', ['Upload the photo to the shared Google Drive folder.', 'Right-click it → Share → Copy link (the folder must be "Anyone with the link").', 'Paste the link into photo_1 (and photo_2 / photo_3 for extra photos). Square or portrait photos look best.']),
        howto('Hide or delete', ['To hide something for now, type yes in the hidden column.', 'To remove it for good, delete the whole row.']),
        howto('Feature on the homepage', ['Put 1, 2, 3… in the featured column. Lower numbers show first in "Our picks".']))),

    h('section', { class: 'admin-card' },
      h('h2', { text: 'Allowed values' }),
      h('p', { class: 'small muted', text: 'type — one of:' }),
      h('div', { class: 'tag-row' }, TYPES.map((x) => h('span', { class: 'tag', text: x.one.en }))),
      h('p', { class: 'small muted admin-gap', text: 'concerns — any of these, separated by commas:' }),
      h('div', { class: 'tag-row' }, CONCERNS.map((c) => h('span', { class: 'tag', text: c.en })))),

    h('section', { class: 'admin-card' },
      h('h2', { text: `All products (${catalog.length})` }),
      h('div', { class: 'admin-table-wrap' },
        h('table', { class: 'admin-table' },
          h('thead', {}, h('tr', {}, ['', 'Product', 'Type', 'Price', 'Stock', 'Row'].map((x) => h('th', { scope: 'col', text: x })))),
          h('tbody', {}, catalog.map((p) => h('tr', {},
            h('td', {}, h('img', { src: p.photos[0].sm, alt: '', width: 44, height: 55, loading: 'lazy' })),
            h('td', {}, h('a', { href: page('product', { id: p.id }), text: `${p.brandName} ${p.name}` }), p.size ? h('span', { class: 'muted small', text: ` · ${p.size}` }) : null),
            h('td', { text: typeById(p.type)?.one.en || '' }),
            h('td', { class: 'tnum', text: p.price == null ? '—' : formatPrice(p.price) }),
            h('td', {}, stockBadge(p, 'badge-inline') || h('span', { class: 'muted small', text: p.stock == null ? 'not tracked' : String(p.stock) })),
            h('td', { class: 'muted tnum', text: String(p.row) }))))))));
}

// Ready-made tracked links: orders placed after tapping one say "Found you via …" in WhatsApp.
function sourceLinks() {
  const base = new URL('./', location.href).href; // the site's home, wherever it's hosted
  const rows = [['TikTok bio', 'tiktok'], ['Instagram bio', 'instagram'], ['WhatsApp status / chats', 'whatsapp'], ['Facebook', 'facebook'], ['QR code or flyer', 'qr']];
  return h('section', { class: 'admin-card' },
    h('h2', { text: 'Links for your posts' }),
    h('p', { class: 'small muted', text: 'Share these instead of the plain website address. When someone orders after tapping one, their WhatsApp message ends with "Found you via TikTok" (or Instagram…), so you can see which posts bring orders. No cookies or tracking are used.' }),
    h('ul', { class: 'admin-links' }, rows.map(([label, src]) => {
      const url = `${base}?utm_source=${src}`;
      return h('li', {},
        h('div', {}, h('strong', { text: label }), h('code', { text: url })),
        h('button', {
          class: 'btn btn-outline btn-sm', type: 'button',
          onclick: async (e) => { if (await copyText(url)) e.currentTarget.textContent = 'Copied'; },
        }, 'Copy'));
    })));
}

function stat(n, label, cls = '') {
  return h('div', { class: `admin-stat ${cls}` }, h('strong', { class: 'tnum', text: String(n) }), h('span', { text: label }));
}

function howto(title, steps) {
  return h('details', { class: 'acc' },
    h('summary', {}, h('span', { text: title }), icon('plus')),
    h('ol', { class: 'acc-body admin-steps' }, steps.map((s) => h('li', { text: s }))));
}
