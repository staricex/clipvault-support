# ClipVault landing page (`site/`)

Static, dependency-free landing page for ClipVault (iPhone). It is the conversion-oriented
replacement for the Notion "ClipVault 지원 안내" page that the App Store currently links to.

- `index.html` — single-page landing (KO default, EN toggle via `?lang=en` or the KO/EN button)
- `styles.css`, `app.js` — styles; language toggle, year-end sale price switch/countdown, honest reviews renderer
- `assets/` — App Store screenshots (WebP), app icon, 1200×630 OG image
- `robots.txt`, `sitemap.xml`, `llms.txt` — crawler/AI-citation files (same pattern as `copit-support`)

## Honest-content rules (do not break)
- **No invented reviews, star ratings or user counts.** `window.CLIPVAULT_REVIEWS` in `app.js` is
  empty on purpose; the reviews section shows an honest "no reviews yet" placeholder and a link to
  write a real App Store review. Only paste real, public App Store reviews into that array.
- No exaggerated claims ("military-grade", "1Password replacement", "hacking is over").
  Copy follows the shipped app (1.0.10) and the App Store listing text.

## Source of facts
- App Store listing (2026-12-23): `https://apps.apple.com/kr/app/clipvault/id6833010855`,
  `https://apps.apple.com/us/app/clipvault-reply-templates/id6833010855`
- App repo docs: `README.md`, `docs/releases/2026-12-23-build-15.md`, `docs/security-hardening-review.md`
- Year-end sale: ₩3,300 / $1.99, then ₩7,700 / $4.99. `SALE_END` in `app.js` is the only date to change.
  It is set to 2027-01-02 00:00 KST (UTC 2027-01-01 15:00), when the App Store Connect price
  schedule switches ₩3,300 / $1.99 to ₩7,700 / $4.99 in the Korean store (US store: 2027-01-02
  04:00 UTC per Apple's country start times). Because the switch is at midnight KST, the deadline
  text is date-only (`1월 1일까지` / `through Jan 1 KST`) and is derived from `SALE_END` as the
  final sale day (one moment before `SALE_END` in KST). At that moment `[data-price="sale"]` hides and `[data-price="regular"]` shows. The meta description,
  JSON-LD, `llms.txt` and `assets/og.png` carry no sale price, because they cannot switch.

## Deploying (after review)
The page uses relative paths, so it works from any static host. Planned home:
`https://staricex.github.io/clipvault-support/` (a public GitHub Pages repo like `copit-support`).
If it is published under a different URL, update the absolute URLs in `index.html` (canonical,
hreflang, OG/Twitter, JSON-LD), `sitemap.xml` and `robots.txt`.

Local preview:

```bash
python3 -m http.server 8765 --directory site
# http://127.0.0.1:8765/      (KO)
# http://127.0.0.1:8765/?lang=en
```
