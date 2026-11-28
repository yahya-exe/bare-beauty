# Bare Beauty — project notes

Static bilingual (EN/AR, RTL) storefront for a Cairo skincare shop run by Yahya's mother and
sister. Ordering is a WhatsApp message, not a checkout. Also a portfolio/sales demo piece.

## Commands (verified)

- Run locally: `python tools/serve.py [port]` → http://localhost:5173 (default port).
  Uses no-cache headers so edits show on refresh; plain `python -m http.server` lets the
  browser cache ES modules and hides changes.
- No build, no tests, no package manager. Vanilla HTML/CSS/ES modules.

## Rules for this repo

- Public data only. The source price sheet has buying price/profit — never commit it
  (`*.pdf`, `*.xlsx` are gitignored). The product sheet (Google Sheet, published as CSV;
  bundled fallback `data/products.csv`) holds selling price + stock only.
- The sheet is edited by non-technical people: `catalog.js` must tolerate messy cells and
  report problems via `getIssues()` (shown on admin.html) rather than crash or drop silently.
  Photos may only come from bundled files or Google Drive/lh3 links (CSP `img-src`).
- Never build DOM from strings: use `h()` from `assets/js/ui.js` (textContent only). CSP has
  no `'unsafe-inline'` — no inline scripts, styles or `style=""` attributes; set styles via CSSOM.
- All copy goes through `assets/js/i18n.js` (`en` and `ar` must stay in sync). Arabic copy
  addresses the customer in the feminine, in light Egyptian register.
- Use CSS logical properties; Arabic must never get letter-spacing (breaks joining).
- Don't gate visibility on `requestAnimationFrame` — background tabs and some in-app
  browsers withhold frames. Commit start state with a forced reflow instead.
- Product images: re-encode through System.Drawing (strips metadata) at 1100px + 520px `-sm`.
  Pillow doesn't build on this machine's msys2 Python.
- Fonts are self-hosted (`assets/fonts/`, variable files with weight ranges); CSP allows
  only `'self'` for styles and fonts. Don't re-add Google Fonts links.
- In `order.js`, anything `read()` touches at module load must be declared above it (a TDZ
  error there once silently emptied every order list). Keep `limitOf` a function declaration.
- Write `\u` escapes in JS regexes via PowerShell single-quoted strings or check the result:
  some editors decode them into literal invisible characters.
- Hosted on Cloudflare Pages (project `bare-beauty`, account of 1mansoora96 Gmail), auto-deploys
  from `main`. Internal links are extensionless (`shop`, not `shop.html`) — Cloudflare 308-redirects
  `.html`. `404.html` uses `<base href="/">` because it's served at any depth.
- Git identity: personal (`yahya-exe`), set per-repo. Branch `main`.
