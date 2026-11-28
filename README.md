# Bare Beauty

Bilingual (English / Arabic) storefront for **Bare Beauty**, a Korean & Japanese skincare shop in
Cairo. There is no cart checkout: shoppers build an order list and send it to the shop on
WhatsApp in one tap.

- Shop by concern, by type and by brand, plus search and sort
- English ⇄ Arabic with full right-to-left layout
- WhatsApp order list with quantities, totals and optional name/area/notes
- Mobile-first, no frameworks, no build step, no tracking scripts

## Run it locally

```
python tools/serve.py
```

Then open http://localhost:5173. (Opening the HTML files directly with `file://` will not
load products — browsers block that.)

## Updating prices (for the shop)

Prices and stock live in **`data/prices.csv`** — open it in Excel or Google Sheets.

| column | meaning |
|---|---|
| `id` | product code — **don't change** |
| `product` | name, just for reading |
| `price_egp` | selling price in EGP (`1140`, `1,140` and `1140 EGP` all work) |
| `available` | `yes` or `no` (`no` shows "Sold out" and blocks ordering) |

**Live editing with Google Sheets (recommended):** import `data/prices.csv` into a Google
Sheet, then *File → Share → Publish to web → CSV*, and paste the link into
`priceSource.sheetCsvUrl` in `assets/js/config.js`. From then on, changing a price in the
sheet updates the site within a few minutes — no redeploy. If the sheet is ever
unreachable, the site falls back to `data/prices.csv`.

> Never put buying prices or profit in any file in this folder — everything here is public.

## Adding a product

1. Add photos to `assets/img/products/` as `<id>-1.jpg` (≈1100px) and `<id>-1-sm.jpg` (≈520px).
2. Add an entry to `data/products.json` (copy an existing one; `id` must be lowercase-with-dashes).
3. Add a row with the same `id` to the price sheet.

Concerns, product types and brands are defined in `assets/js/catalog.js`.

## Settings

`assets/js/config.js` holds the WhatsApp number/link, social links and price source.
Set `whatsappNumber` (e.g. `201012345678`) so orders open WhatsApp with the message already
typed; without it, the order is copied to the clipboard and the shop's WhatsApp link opens.

## Deploying

Any static host works. On Netlify or Cloudflare Pages, `_headers` adds the security headers
(CSP, HSTS, frame blocking, etc.) automatically.

## Layout

```
index.html shop.html product.html about.html contact.html faq.html 404.html
assets/css/styles.css      all styles (logical properties → RTL for free)
assets/js/boot.js          sets language/direction before first paint
assets/js/main.js          entry: shell, catalogue, page module
assets/js/{config,i18n,catalog,order,ui}.js
assets/js/pages/{home,shop,product}.js
data/products.json         product content (EN/AR)
data/prices.csv            prices + availability
tools/serve.py             no-cache local dev server
```
