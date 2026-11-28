# Bare Beauty

Bilingual (English / Arabic) storefront for **Bare Beauty**, a Korean & Japanese skincare shop in
Cairo. There is no cart checkout: shoppers build an order list and send it to the shop on
WhatsApp in one tap, with the whole order already typed.

- Shop by concern, by type and by brand, plus search and sort
- English ⇄ Arabic with full right-to-left layout
- WhatsApp order list with quantities, totals and optional name/area/notes
- Products, prices, **stock** and photos managed from a Google Sheet — no code needed
- Mobile-first, no frameworks, no build step, no tracking scripts

## Run it locally

```
python tools/serve.py
```

Then open http://localhost:5173. (Opening the HTML files directly with `file://` will not
load products — browsers block that.)

## Managing products (for the shop)

Everything lives in one spreadsheet — the **products sheet**. Open **`/admin.html`** on the
site for links to the sheet and the photos folder, step-by-step help, and a checker that
flags any row with a mistake.

| column | what to put |
|---|---|
| `id` | leave empty for new products (made automatically); don't change existing ones |
| `brand`, `name`, `size` | as you want them shown |
| `type` | Cleanser, Toner, Serum, Moisturiser, Eye care, Sunscreen, Set or Hair care |
| `concerns` | comma-separated, e.g. `Acne & blemishes, Dark spots` (full list on the admin page) |
| `price_egp` | selling price — `1140`, `1,140` and `1140 EGP` all work |
| `stock` | how many you have. `0` = **Sold out**. Empty = not tracked. Customers can't order more than this |
| `featured` | `1`, `2`, `3`… to show in "Our picks" on the homepage |
| `photo_1`–`photo_3` | a Google Drive share link (folder must be "Anyone with the link") |
| `description_en`, `description_ar`, `ingredients` | optional text |
| `hidden` | `yes` to hide a product without deleting it |

To delete a product, delete its row.

**Connecting the Google Sheet:** import `data/products.csv` into a Google Sheet, then
*File → Share → Publish to web → (the products tab) → CSV* and paste that link into
`priceSource.sheetCsvUrl` in `assets/js/config.js` (and the normal edit link into
`sheetEditUrl`). Sheet changes reach the site within about 5 minutes — no redeploy. If the
sheet is ever unreachable, the site falls back to the bundled `data/products.csv`.

> Never put buying prices or profit in the sheet — published sheets are public.

## Settings

`assets/js/config.js` holds the WhatsApp number, social links, the sheet links, the
"Only N left" threshold (`lowStockAt`) and the per-item order cap.

## Hosting

Live at **https://bare-beauty.pages.dev** on Cloudflare Pages (free). Every push to `main`
on GitHub redeploys automatically within a minute — there is no build step (output dir `/`).
`_headers` adds the security headers (CSP, HSTS, frame blocking, etc.).

Links are written without `.html` (`/shop`, `/product?id=…`), matching how Cloudflare serves
pages; `tools/serve.py` does the same locally. If you move to a custom domain, update the
absolute `https://bare-beauty.pages.dev` addresses (canonical/og tags, `sitemap.xml`,
`robots.txt`). `sitemap.xml` lists products as of its last update — regenerate it after
adding many products.

## Layout

## Tracking where orders come from

`/admin.html` lists ready-made links (`?utm_source=tiktok`, `instagram`, `whatsapp`, …). An
order placed after tapping one ends with "Found you via TikTok" in the WhatsApp message.
Nothing is tracked or stored beyond the visitor's own browser tab, and there are no cookies.

```
index.html shop.html product.html about.html contact.html faq.html privacy.html
thanks.html (after sending an order)  admin.html (shop checker)  404.html
assets/fonts/              self-hosted fonts (no Google requests)
assets/css/styles.css      all styles (logical properties → RTL for free)
assets/js/boot.js          sets language/direction before first paint
assets/js/main.js          entry: shell, catalogue, page module
assets/js/catalog.js       loads + validates the product sheet
assets/js/{config,i18n,order,ui}.js
assets/js/pages/{home,shop,product,admin}.js
data/products.csv          bundled copy of the product sheet (fallback)
tools/serve.py             no-cache local dev server
```
