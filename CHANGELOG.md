# Changelog

All notable changes to the Haymarket Bicycles website, in chronological order. Open and future work lives in `PLAN.md`; day-to-day staff content workflows live in `reviews-update-guide.md`, `answers-update-guide.md`, and `features-implementation-guide.md`.

## 2027

### January 2027 — Product Images Converted to WebP

- **All five product photos are now WebP, 97% lighter** — the catalog served five full-size
  PNGs (1.1–4.2 MB each, 9.4 MB total) on a card that displays them 256 px tall. Each was
  converted with the README's one-liner (`magick input.png -resize 1200x -quality 82
  output.webp`) to 1200 px wide WebP at quality 82: 38–72 KB each, 285 KB total, a 97.1%
  reduction. `src/products.ts` now points at the `.webp` files and the PNGs are removed.
  Verified in the built site at 390 px and 1440 px viewports: all five images return 200 as
  `image/webp`, decode at 1200 px wide, and stay sharp (PSNR 42.7–44.6 dB against the
  originals). Typecheck, lint, and the production build pass. Plan item 16.

## 2026

### December 2026 — Documentation Consolidated

- **The two planning files are now one** — `ROADMAP.md` and `2027-task-list.md` tracked nearly the same work in two places (the roadmap had already fallen out of sync with the task list). Both are merged into a single `PLAN.md`: open work by priority up top, the seven completed code-review fixes as a record below. Every cross-reference in the README, CHANGELOG, and features guide updated to match.
- **README slimmed to evergreen reference** — what the site is, the stack, how to run and deploy it, the post-deploy checklist, and pointers to the other docs. History and planning live in CHANGELOG and PLAN only.

### December 2026 — Real 404 Status with a Dedicated Page (Review #10)

- **Unknown URLs now return a true HTTP 404** — `public/_redirects` is a single rule
  (`/*  /404.html  404`); the old SPA-fallback rewrite answered every address with
  status 200 and the home page's title, description, and canonical, so crawlers saw
  home-page duplicates under junk URLs. No SPA rule is needed because the pre-renderer
  writes every known route to disk and Netlify serves static files before redirects.
- **A dedicated 404 page is generated at build time** — a new build plugin derives
  `dist/404.html` from the prerendered home page and gives it its own metadata from a new
  `/404.html` entry in `src/pageMeta.ts`: title "Page Not Found | Haymarket Bicycles",
  its own description and canonical, a `noindex` robots directive, and all structured
  data stripped (a 404 page is not a business listing). Visitors get the same 404
  experience as before — Back to Home / View Services / Browse Catalog buttons and shop
  contact details from `shopInfo`.
- Verified in the built output: `dist/404.html` carries the noindex meta and no JSON-LD,
  the generated sitemap contains no `/404.html` URL, and every known route still ships
  its own HTML. Typecheck, lint, and build pass.

### December 2026 — Time-Bomb Copy Removed (Review #6)

- **Copy that would go wrong on a known date is now derived or timeless** — the Home hero says "serving … since 2007" (never goes stale); the About page and the Home "Years of Service" stat compute their count from the founding year recorded in `shopInfo.ts` via a new shared helper, so they read 19 today and roll to 20 automatically in 2027; the footer copyright year comes from the build date.
- **Unsourced marketing claims removed** — "15K+ Happy Riders" and "2000+ Bikes Sold" had no source anywhere in the project; the stats block now shows the sourced review count from `src/reviews.ts` ("1,097 Customer Reviews") alongside the derived years figure. Verified in the built HTML: no unsourced numbers remain, and the year values render correctly at prerender.

### December 2026 — Shop Details Routed Through shopInfo (Review #5)

- **One source of truth for the shop's contact details** — every hardcoded phone number, address, and email now reads from `src/shopInfo.ts`: the Home info bar and all four contact cards (the Google Maps link is now built from the shared address), the mobile sticky call bar (link + screen-reader label), the error boundary, and the 404 page. Previously a phone change meant editing at least five files, and the error pages — the ones nobody tests — were easy to miss. Built HTML renders identical values; typecheck, lint, and build pass.

### December 2026 — Store-Hours Badge Computed Live (Review #4)

- **The Open/Closed badge no longer freezes at build time** — the prerendered HTML now ships a neutral placeholder (the posted hours: "Tue-Sat 11-6 · Sun 12-5"), and the real Open/Closed state is computed after the page loads in the visitor's timezone, re-checked every minute so a tab left open past closing corrects itself. Crawlers no longer index a build-time open/closed verdict, and the badge text carries a hydration guard for the expected placeholder-to-status swap. The America/New_York timezone logic is unchanged. The remaining "Closed" in the built home page is the static Monday row in the contact card's hours table — correct content, not the badge.

### December 2026 — CTA Contrast Fixes (Review #3)

- **Primary buttons now meet WCAG AA** — every button that had white text on lime (`#73BB44`, 2.35:1) or orange (`#F36E32`, 2.96:1) now uses darkened accessible shades: lime → `#4C7A22`, orange → `#B84E19` (both ≥5:1), with matching darker hover shades. Affected every main CTA: Home hero buttons, "View Full Catalog", "Contact Us for Details", all answer-page call-to-action buttons, the mobile sticky call bar, the back-to-top button, and the modal "Call Now" button.
- **Lime and orange text on white darkened** — "View topic"-style links, section labels ("From the shop"), stat numbers, the Home e-bike notice link, the "Open Now" badge text, and product category labels now use the darker shades instead of failing AA on white backgrounds. Nav/footer link hover colors moved from lime to dark green.
- **Icons on bright brand fills** — white icons sitting on lime/orange circles (info bar, service cards, contact cards, About cards, phone modal, topic badges) switched to dark green so the pairing also clears the 3:1 non-text contrast floor; the bright brand fills themselves are kept, as are lime borders, bullet dots, and accent underlines. Social chips adjusted (dark-green glyph on the lime TikTok chip).
- Verified: no `text-white`-on-`#73BB44`/`#F36E32` pairings remain in source or built HTML; typecheck, lint, and build pass.

### December 2026 — Real Content Dates for Sitemap and Prices Stamp (Review #2)

- **Service prices file restructured with a real update date** — `content/service-prices.json` is now an object: `prices_updated` (a calendar-validated YYYY-MM-DD date) plus the `packages` array. The build validates the date; a fake date like `2026-13-45` fails the build with a named error. Staff workflow is unchanged — edit a price, then set `prices_updated` to the day you changed it.
- **"Prices updated" stamp and `/services` sitemap date now come from that field** — previously both were computed from file modification times, which report the checkout/build date (every deploy claimed every page changed; a price change and a CSS tweak looked identical). The `__PRICES_UPDATED__` build constant was removed; the Services page reads the date from the same validated loader as the price table.
- **Sitemap dates are content dates everywhere** — Home, Catalog, and About carry a hand-maintained `lastmod` in `src/pageMeta.ts` (update it when you change a page); the Answers index and topic pages derive their date from the newest answer's `updated` frontmatter automatically; answer pages already used their own frontmatter date. The mtime helper remains only as a fallback. No route in the generated sitemap reports the build date anymore.

### December 2026 — Product Images Fixed on Catalog (Review #1)

- **Product images now load on the catalog page** — the five products stored bare image filenames (`trek-domane.png`), so on `/catalog` the browser requested `/catalog/trek-domane.png`, which does not exist; the SPA fallback answered and visitors saw the 404 page instead of the photo (confirmed live during the December code review). Paths are now root-relative (`/trek-domane.png`), and the product card's image gained `width`/`height` (stops layout shift), `loading="lazy"`, and `decoding="async"`. Verified in the built HTML: all five cards request the correct root paths and the files exist. First of the 14 review findings to ship; tracked in `PLAN.md`.

### December 2026 — External Code Review Received

- **Full-codebase external review received** (fresh clone, typecheck/lint/build, live-site checks). 14 findings: one blocking (product images broken on /catalog), two high freshness issues (sitemap `lastmod` and the "Prices updated" stamp report the build date), high-priority CTA contrast failures (white on lime/orange below AA), a build-frozen store-hours badge, hardcoded shop details bypassing `shopInfo`, time-bomb copy ("19 years" wrong in 2027, unsourced marketing figures), string product prices, incomplete security headers (no CSP/HSTS), IndexNow state in `node_modules`, the confirmed production soft-404, plus dead-code, accessibility, typing, and testing items. "What works well" also documented. No code changed in this pass — every finding is captured, sequenced, and sized in `2027-task-list.md` (the year's operational plan); this review is the reference behind tasks 1–14 there.

### December 2026 — Production Security Headers

- **`public/_headers` added** — the five security headers the dev server already sets (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy`) now ship on the live Netlify site for every route. Previously production served no security headers at all; the build-time header plugin only affects local development. No app code changes.

### December 2026 — Quick Wins Sweep (5 items)

- **About page linked from navigation** — added to the Home desktop nav, the mobile menu, the non-Home header (desktop widths), and the footer Quick Links; previously nothing on the site pointed at `/about`
- **Leftover Supabase variables removed from `.env`** — the two `VITE_SUPABASE_*` variables were still present despite earlier cleanup notes claiming they were gone; the file now truly contains no variables. No code referenced them.
- **robots.txt sitemap host fixed** — the `Sitemap:` line pointed at the apex domain; it now uses the canonical `https://www.haymarketbicycles.com/sitemap.xml`
- **react-helmet-async removed** — the package (unused since the pre-rendering switch) is dropped from dependencies along with its ESM alias in `vite.config.ts`; build verified
- **Per-page JSON-LD trimmed** — the site-wide FAQPage block (four generic shop questions from `index.html`) now ships only on Home; every other route strips it. Result per route: Home keeps FAQ + BikeStore + Organization; `/services` keeps BikeStore + Organization + its 12 Service/Offer blocks; answer pages keep their per-question FAQPage + BreadcrumbList; topic/index pages BreadcrumbList; Catalog and About keep BikeStore + Organization only. Verified by grep audit across the built pages.

### November 2026 — Services Price Table (data-driven)

- **`content/service-prices.json` is now the single source of truth for service packages** — all 12 packages (name, price, what's included, optional `price_note`, optional per-row `turnaround`) migrated from the old hardcoded card data; `src/services.ts` is now a thin adapter over it so Home/Services keep working
- **Services page rebuilt as a real HTML table** — one row per package (Service / Price / What's included / Turnaround); page-level turnaround statement added above the table ("Typical turnaround: 5 days October–February, 10 days March–July"), with per-row overrides shown only where they differ; the old card grid is gone — on phones the same data renders as stacked cards instead
- **"Prices updated" stamp** shown on the page, computed from the same file mtimes the generated sitemap uses for the `/services` `lastmod` — page stamp and sitemap date are guaranteed identical by construction (injected as a build-time constant from `plugins/sitemap.ts`'s helper)
- **Per-package Service + Offer JSON-LD generated from the same JSON** — 12 Service blocks injected only into `/services` static HTML; each links to the site's BikeStore via `provider: {@id: .../#store}`; exact `price`+`priceCurrency` when `price_note` is empty, `priceSpecification.minPrice` when a note like "plus parts" is present (2 packages)
- **Removed the stale site-wide service catalog schema** (OfferCatalog with outdated, price-less entries from an old page version) that shipped on every page; BikeStore business schema unchanged and kept on every page
- **Build-time validation** of the JSON (unique ids/names, positive prices, required text fields, string-typed optional fields) — the build fails with a file-and-field-named error
- Sitemap `/services` `lastmod` and IndexNow watchlist now track `content/service-prices.json`
- **Follow-up cleanup (November 2026)** — with the table replacing the cards, the now-unused `ServiceCard` component and the `src/services.ts` adapter were removed; service data flows from `content/service-prices.json` through `src/serviceData.ts` (parser/validator) and `src/serviceIndex.ts` (runtime loader) only
- Docs corrected to match: the answers staff guide and the features implementation guide now point at `content/service-prices.json` instead of the removed file, and the features guide's SEO section was rewritten for the current build-time meta/schema pattern (the `<SEO>` component and hand-edited sitemap instructions predated the pre-rendering work)

### November 2026 — Answers Content Hub (24 Q&A pages)

- **New `/answers` section** — a question-and-answer hub for local search and customer questions: an index page with client-side search, five topic pages, and one dedicated page per question, all pre-rendered as static HTML with per-page title/description/canonical/OG tags
- **24 answers across 5 topics** — service-repair (7), e-bikes (5), buying (6), bike-fit (2), riding-local (2); pricing and shop facts sourced from `src/services.ts`, `src/shopInfo.ts`, and `content/about.md`
- **Content lives in Markdown, not code** — each answer is one file in `content/answers/` with YAML frontmatter (`title`, `slug`, `topic`, `description`, `answer_summary`, `updated`, `related`, optional `featured`); adding or editing an answer requires no code changes and rebuilds on Netlify automatically
- **Build-time validation** — every answer file is checked at build: unique slugs, valid topic values, real `updated` dates, `related` slugs must point at existing files, description max 155 characters; the build fails with a clear per-file error message
- **Per-answer FAQPage structured data** — each answer page ships a schema.org FAQPage built from its question and `answer_summary`, replacing the site-wide FAQPage block on those routes (tempered-regex strip in `vite.config.ts`); topic and index pages ship BreadcrumbList instead
- **Topic system** — single config (`src/answerTopics.ts`) defines each topic's label, tagline, icon, color, and call-to-action; topic CTAs link to `/services` or open a phone call depending on topic
- **Common questions blocks** — new `CommonQuestions` component surfaces answers contextually: featured answers on Home, service-repair on Services, buying on Catalog; each is an accordion linking to the full answer page
- **Answers in nav and footer** — desktop, mobile, and footer links added to `Layout.tsx`
- **Sitemap and IndexNow** — all 30 answer URLs (index + 5 topic pages + 24 answers) included in the generated sitemap with per-file `lastmod`; IndexNow pings changed answer URLs on deploy
- **Search** — client-side search on the Answers index matches question titles and summaries
- **Related answers** — hand-curated `related` slug lists cross-link answers; "Related answers" section on each answer page
- **Staff workflow guide** — new `answers-update-guide.md` covers the file format, the five topics, how to add/edit answers, and every build validation rule
- **Brand-list correction** — `content/about.md` and the About page now list all five brands (Trek, Cannondale, Orbea incl. custom MyO ordering, Aventon, Time); the new Cannondale/Orbea answer reflects the owner-supplied fact that both are sold (Cannondale floor stock/order, Orbea via MyO custom builds)

### November 2026 — Generated Sitemap, IndexNow, Unified Footer, About Page

- **Sitemap generated at build time** — `sitemap.xml` is now produced automatically after each build from the route list instead of being hand-maintained in `public/`; each `<lastmod>` comes from the actual modification date of that route's content files (products/services/reviews/page source), so it stays accurate with no manual editing
- **IndexNow support for Bing/Copilot** — a verification key file lives on the site, and a build plugin pings the IndexNow endpoint with every URL whose content changed since the previous build; runs automatically on Netlify/CI builds, skipped locally, and can be disabled with `DISABLE_INDEXNOW=1`
- **Unified footer on every page** — the footer now shows the shop name, full address, phone, and hours as plain text, all read from one shared config file (`src/shopInfo.ts`) that matches the JSON-LD values exactly; the old duplicated home-only footer block was removed
- **New About page** (`/about`) — covers ownership (independent, locally owned), opening (2007), brands carried (Trek, Aventon, Time), services offered, and towns served; every fact is sourced from `content/about.md` (created alongside the page from facts already published on the site — the owner's name is not stated anywhere yet; edit `content/about.md` to add it)
- About page ships its own static HTML with its own title/description/canonical, and is included in the generated sitemap
- Not yet linked from navigation — adding it to the nav/footer links is an open item (shipped in December 2026; see the About-page nav entry above)

### November 2026 — Static Pre-rendering (SSG) + AI Crawler Policy

- **Every route now ships complete static HTML at build time** using `vite-react-ssg` — crawlers and scrapers without JavaScript see the full page text (verified output: Home 75 KB, Catalog 28 KB, Services 25 KB)
- **Per-route head tags baked in at build time** — each generated HTML file carries its own `<title>`, meta description, canonical URL, and Open Graph/Twitter tags from a new shared config (`src/pageMeta.ts`); wording is identical to the previous runtime tags
- **Removed react-helmet-async usage** — the shared `SEO` component and its runtime meta injection are gone (head tags moved to build time); the package still sits in `dependencies` pending a cleanup pass, along with its Vite alias in `vite.config.ts`
- **robots.txt: AI crawlers allowed on purpose** — explicit Allow rules for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, and Bingbot, plus the standard `User-agent: *` allow-all and the sitemap reference
- **Build command changed** to `vite-react-ssg build` (Netlify config unchanged — it runs `npm run build`); the dev server is unchanged (`vite`, plain client-side rendering)
- **react-router-dom moved 7 → 6** (vite-react-ssg peer requirement; the site only uses APIs identical in both versions, so no code changes were needed beyond the route definitions)
- **Restored `_redirects` to `public/`** — it had gone missing from the project source (only the built copy survived). SPA fallback unchanged: unknown URLs serve the app shell and show the 404 page
- Unknown URLs keep the existing behavior — the site loads and visitors see the Not Found page; no hard-404 status change
- Route definitions restructured for the pre-renderer (`src/App.tsx`) with lazy per-page loading preserved; React still hydrates each page so menus, modals, and smooth scrolling work exactly as before

### October 2026 — MailerLite Newsletter Tracking

- Added the MailerLite Universal snippet to the shared page head so it loads on every page (Home, Catalog, Services, 404); account `2525753`
- Snippet loads async in the background, so it does not slow the page down
- The site itself shows nothing new yet — MailerLite forms/pop-ups created in the MailerLite dashboard will now display on the site automatically
- Note: the cookie-consent banner and privacy policy page (see `PLAN.md`) became more relevant now that a third-party script is present, since MailerLite may set cookies

### July 2026 — Code Review Fixes (9 fixes)

- **Canonical host consistency** — all URLs (canonical, OG, JSON-LD, sitemap, robots.txt) now use `https://www.haymarketbicycles.com`; Netlify must keep `www` as primary domain
- **Fixed invisible 404 button** — the page used undefined `primary-*` Tailwind classes; rebuilt with brand palette and wrapped in Layout
- **Timezone-aware store hours** — Open/Closed badge now computes in America/New_York (was visitor-local time; DST-safe)
- **Wired ProductCard CTA** — "Contact Us for Details" was a dead button; now links to `/#contact` with per-product aria-label
- **SPA navigation** — cross-page section links use `useNavigate` instead of `window.location.href` (no full page reloads)
- **Schema cleanup** — removed self-serving Review schema, nav-shaped BreadcrumbList, and the keywords meta site-wide
- **Open Graph image** — new 1200×630 `og-image.png` with site name, dimensions, alt; schema image refs use URL-safe `logo-horizontal.png`
- **Content corrections** — removed a step-through-frame claim from Trek FX card; fixed price formatting ($6,499) and Story-section grammar
- **(Inaccurate log entry removed)** — a WebP image-conversion entry was recorded but the conversion was never applied; product PNGs remain in use. Converting them is an open roadmap item.

### June 2026 — Customer Reviews Section

- `src/reviews.ts` with 9 hand-picked 5-star Listen360 reviews; `totalReviewCount` constant (1,097)
- `ReviewCard` component (star ratings, name, date, full text)
- Reviews section on Home between Featured Products and Our Story, with Listen360 badge and "Read All 1,097 Reviews" CTA
- Created `reviews-update-guide.md` for quarterly non-developer refresh

### January 2026

- **E-bike service requirements notice** — full notice on Services page (`#ebike-requirements`) with hash navigation; brief disclaimer on Home's E-Bike Specialists card
- **Contact navigation** — service card buttons changed to "Contact for Service" routing to `/#contact`; Catalog and Services CTA buttons fixed to route to `/#contact`; Home hash navigation implemented

## 2025

### November 2025

- **Cleanup** — fixed services typo ("Service Lefel 1"), updated sitemap dates, renamed package to `haymarket-bicycles`, verified phone number consistency, removed unused Supabase dependency and cleaned imports
- **Accessibility** — ARIA labels on all navigation buttons and hero CTAs; ESC handlers for PhoneModal and mobile menu
- **Architecture** — shared `Layout` component replacing per-page nav/footer duplication; `src/utils/helpers.ts` utility library (phone formatting, scroll helpers, device detection, store-hours calculation)
- **SEO** — react-helmet-async with per-page titles/descriptions; reusable `SEO` component
- **UX** — BackToTop button (appears after 300px), real-time StoreHours indicator (Mon closed, Tue–Sat 11–6, Sun 12–5), LoadingSpinner for route transitions, 48px touch targets
- **Performance** — React.lazy code splitting for all routes; width/height on logo images to prevent layout shift
- **PhoneModal focus trap** — Tab cycling within modal, focus returns to trigger on close

> Note: the `.env` Supabase variables were left behind during this cleanup and removed in September 2026.

## 2024–2025 (Foundation sessions)

- **Contact section redesign** — removed contact form (simplified UX), four-card grid with icon backgrounds, direct "Call Us Now" tel: link
- **Content** — hero headline "Haymarket's Neighborhood Bicycle Shop Since 2007"; "18 years" tagline; section titles emphasizing Haymarket/Gainesville/Northern Virginia
- **Brand colors** — official logo palette applied site-wide (Deep Forest `#144D3A`, Lime `#73BB44`, Orange `#F36E32`, Yellow `#F5E100`, Lime `#CBD92A`)
- **Typography** — Montserrat for headings/nav/buttons (Extra Bold 800 for H1 matching the logo), system fonts for body
- **SEO foundation** — meta tags, geo tags, Open Graph/Twitter cards, BikeStore/Organization/Service/FAQPage schema, robots.txt, sitemap.xml, image alt text
- **Core UX** — PhoneModal for desktop with copy-to-clipboard, responsive mobile menu, smooth scrolling, social media links

## Historical Reference

- **Supabase:** was briefly planned as a backend (a `groupride.md` plan for a Supabase-backed Community Rides section existed); the dependency was removed in November 2025 and the site is now fully static. The Community Rides concept was later redesigned as static **Local Rides** + **Maintenance Video Guides** pages — see `features-implementation-guide.md`.
