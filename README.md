# ThePortfolio

Portfolio site (`/index.html`) with 10 one-page demo websites for businesses (`/demos/`). Istoselidakias works with businesses all over Greece.
Plain HTML + CSS, a few lines of vanilla JS, no build step. All copy is in Greek and lives in the HTML.

```
/
├─ index.html               portfolio (indexable); also the source of prices and the contact form for the landing pages
├─ assets/                  portfolio css, js, fonts (Inter), logo.svg / logo-light.svg / favicon.svg
│  └─ shots/                generated screenshots ({slug}-desktop/-mobile[-thumb].webp)
├─ demos/
│  ├─ reset.css             the only shared file (CSS reset)
│  └─ 01-butcher/ … 10-groomer/
│       (01-butcher/eshop.html: e-shop example for the Πλήρες package)
│  └─ admin/                sample admin panel: orders.html, appointments.html
│       index.html, style.css, logo.svg, fonts/, img/
├─ scripts/screenshots.mjs  regenerates assets/shots with Playwright
├─ scripts/bust-cache.mjs   adds ?v=<hash> to CSS/JS links (npm run bust)
├─ scripts/og-image.mjs     renders assets/og-image.jpg, the link preview image
├─ scripts/google-tag.html  the Google tag with Consent Mode v2 (the only copy)
├─ scripts/add-google-tag.mjs  puts it in the <head> of every page (npm run tag)
├─ scripts/service-pages.py generates the service pages (kataskevi-istoselidas, kataskevi-eshop, social-media, …)
├─ scripts/content-pages.py generates the 8 industry pages and odigoi/ (guides)
├─ tools/                   social media material (intro video, Instagram posts), noindex
├─ _headers, robots.txt     Cloudflare Pages (robots.txt points to sitemap.xml)
├─ sitemap.xml              every indexable page (demos and tools/ are noindex)
└─ PHOTOS.md                photo sources (Unsplash License)
```

## Fill in before going live

In `index.html`:

- The interest form in «Επικοινωνία» is sent by Web3Forms (web3forms.com) to the email the access key was created with. The key is the `access_key` hidden input in `index.html`; get a new one at web3forms.com to change the receiving address.
- The FAQ answers are drafts: check them, especially «Τι γίνεται αν σταματήσω;»

## Editing

- Text: edit the HTML directly. Demo buttons and links all point to `#` on purpose.
- Fonts are self-hosted per demo (`fonts/`, Latin + Greek subsets from Google Fonts via Fontsource). The `@font-face` rules are at the top of each `style.css`.
- Logos are SVG with the text converted to outlines, so they render the same everywhere. To change a business name in a logo, the SVG has to be regenerated or redrawn.
- Demo pages carry `<meta name="robots" content="noindex">`; the portfolio does not.

## Screenshots

After changing a demo, regenerate its screenshots:

```bash
npm install
npx playwright install chromium
npm run shots                       # all demos
npm run shots -- 04-hair 10-groomer # only some
```

Desktop: 1440×900 viewport, mobile: 390×844 (2× pixel density), both full page, WebP.
The script also writes `-thumb` versions (top of the page) for the portfolio cards, and smaller full-page `-hero` versions (1120px / 440px wide) that the hero showcase and the card hover scroll use. Extra pages such as the e-shop example are listed in `EXTRA_PAGES` in the script.

## Google Ads (conversion tracking)

- **The tag.** `scripts/google-tag.html` holds the Google tag (AW-18576739572). It sets Consent Mode v2 to `denied` for `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage` before its `config` call. If the visitor accepted on an earlier visit, it restores that choice first.
- **Adding it to pages.** `npm run tag` puts the tag right after `<meta charset>` in every page, demos included but not `tools/`. The two page generators run it themselves. To change the tag, edit `scripts/google-tag.html` and run `npm run tag`; don't edit the copies in the pages.
- **Consent banner.** `assets/tags.js` shows the cookie banner, with «Αποδοχή» and «Απόρριψη» given the same weight. The choice is stored in `localStorage`, and «Ρυθμίσεις cookies» in the footer reopens the banner. The choice updates consent to `granted` or `denied`.
- **Conversions.** `assets/tags.js` also holds the conversion labels:
  - `call` (`EC0LCP_b_LgdEPSZippF`) fires on any tap on a `tel:` link, through one click listener on `document`.
  - `lead` (`mJKcCPzb_LgdEPSZippF`) is sent by `assets/form.js` only after Web3Forms answers success. The same form and script are on the home page, `/kataskevi-istoselidas`, `/kataskevi-eshop` and every `/istoselida-gia-*` page.
- **Ad blockers.** Every `gtag` call is guarded with `typeof gtag === 'function'`, so the site keeps working when the tag is blocked.
- **Verify.** Use Tag Assistant, or DevTools → Network filtered on `googleadservices` or `ccm`, and look for the label. In those requests, `gcs=G100` means consent is denied and `G111` means it was granted.

Run `npm run bust` after editing `tags.js` or `form.js`.

## SEO

- Canonical address: `https://istoselidakias.gr/` (canonical link, `og:url`, sitemap, structured data in `index.html`).
- Link preview image for Viber / WhatsApp / Facebook: `assets/og-image.jpg` (1200×630).
- Google Search Console: resubmit `https://istoselidakias.gr/sitemap.xml` after adding pages.
- `<title>`/description target «κατασκευή ιστοσελίδων / e-shop» for all of Greece (no single city); the share preview (`og:title`) is «Istoselidakias – Ιστοσελίδες, social media, βίντεο & AI bots».
- JSON-LD `@graph`: `WebSite`, `ProfessionalService` (phone, area served: Greece, offers with prices) and `FAQPage` (generated from the FAQ text; keep them in sync when the FAQ changes).
- The landing pages each have their own title, description and JSON-LD: 6 service pages, 8 industry pages (built around the demos) and the guides in `odigoi/`. To change them, edit `scripts/service-pages.py` or `scripts/content-pages.py`, run it, then run `npm run bust`.
- The home page is the source for the landing pages. `/kataskevi-istoselidas` (the Google Ads landing page for the Βασικό package) takes its prices, package details, timeline, «Πώς δουλεύουμε» steps and FAQ answers from `index.html`. After changing a price or the form there, run both page scripts again.
- The contact form on the landing pages is copied from `index.html`. Each copy has a hidden «Σελίδα» field with the page's address, so every email says which page the lead came from, and the page's package is preselected.
- `sitemap.xml` lists every indexable page; demos and `tools/` are `noindex`.
- `_headers` adds `X-Robots-Tag: noindex` on `*.pages.dev`, security headers and long caching for the versioned CSS/JS and fonts.
- `404.html` (noindex) stops Cloudflare Pages from serving the home page for unknown URLs.

## CSS/JS changes

Every page links its CSS and JS with `?v=<hash>`, so returning visitors get the new files after a deploy instead of a cached copy (Cloudflare tells browsers to keep CSS/JS for hours). After changing any `.css` or `.js`, run:

```bash
npm run bust
```

It only rewrites links whose file content changed.

## Deploy (Cloudflare Pages)

Connect the repo in Cloudflare Pages with:

- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`

Or upload the folder as-is with direct upload. `_headers` adds `X-Robots-Tag: noindex` to everything under `/demos/`.
