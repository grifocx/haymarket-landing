# 2027 Task List — Haymarket Bicycles Website

The year's work plan in one place: every finding from the December 2026 external code
review (full detail preserved in each task below) plus everything still open in
`ROADMAP.md`. When a task ships, tick it here, move the entry to `CHANGELOG.md`, and
delete it from `ROADMAP.md` if it appeared there too.

**Effort:** S = under 1 hour · M = 1–4 hours · L = 4+ hours or multiple sessions
**Source tags:** [Review #N] = item N in the December 2026 code review · [Roadmap] = carried over from `ROADMAP.md`

---

## Q1 — Code-review fixes (do first)

Ordered by the review's own suggested sequence. Items 1–4 are small and together remove
every blocking/high finding; item 1 is a visible bug on the live site today.

- [x] **1. Fix the product images on the Catalog page** — [Review #1, blocking] — *S* — **Done 2026-12-27**
  The five products in `src/products.ts` stored bare filenames (`trek-domane.png`), so on
  `/catalog` the browser resolved them against the route and requested
  `/catalog/trek-domane.png`, which did not exist — the SPA fallback answered and the
  visitor saw the 404 page instead of the photo (confirmed live and in the built HTML).
  **Fixed:** root-relative paths (`/trek-domane.png`) in `src/products.ts`; `ProductCard`
  img also gained `width`/`height` (1200×800 display box), `loading="lazy"`, and
  `decoding="async"` to stop layout shift. Verified in the built HTML: all five cards
  request `/<name>.png` and the files exist at the site root.

- [ ] **2. Replace build-date freshness signals with real content dates** — [Review #2, high] — *M*
  The sitemap `lastmod` and the "Prices updated" stamp on /services both come from file
  modification times, which report the checkout/build date, not the content date — every
  deploy currently claims every page changed, and a price change looks identical to a CSS
  tweak. Add a `prices_updated` field to `content/service-prices.json` and drive both the
  stamp and the `/services` `lastmod` from it; use the answers' existing `updated`
  frontmatter elsewhere, or a small route-date map in `src/pageMeta.ts` for the remaining
  static pages. Never read mtimes for anything a visitor or crawler treats as a date.

- [ ] **3. Fix the failing CTA contrast** — [Review #3, high] — *M*
  White text on the lime (`#73BB44`) and orange (`#F36E32`) buttons measures 2.35:1 and
  2.96:1 — both fail AA, and these are the main buttons ("Our Products", "Contact Us",
  every answer CTA) and the "View topic" links. Verified fixes from the review: lime
  behind white text → `#4C7A22` (5.10:1); orange behind white text → `#B84E19` (5.07:1);
  lime link text on white → dark green on `#9CCB3B` (5.12:1). Keep the bright originals
  for icons, borders, and fills where no text sits on them. Do this together with task 15
  (theme tokens) — the change touches 118 hardcoded hex values.

- [ ] **4. Make the store-hours badge compute after load** — [Review #4, high] — *S*
  `StoreHours` computes Open/Closed during render, so the prerendered HTML freezes the
  build-time state: a visitor with a tab open past closing sees a stale badge, and
  crawlers index the build-time state (the hydration correction is itself a mismatch
  re-render). Render a neutral placeholder in the static HTML and compute the real status
  in an effect after mount, or use a minute-level interval with `suppressHydrationWarning`
  on the label. The America/New_York timezone logic is correct — keep it.

- [ ] **5. Route all shop details through `shopInfo`** — [Review #5, medium] — *S*
  Phone/address are hardcoded in `src/pages/Home.tsx` (contact section),
  `src/components/StickyMobileCTA.tsx`, `src/components/ErrorBoundary.tsx`, and
  `src/pages/NotFound.tsx`. Point all of them at `src/shopInfo.ts` so a phone change is a
  one-file edit — the error pages are the ones nobody thinks to update.

- [ ] **6. Remove the time-bomb copy** — [Review #6, medium] — *S*
  "19 years" (Home, About) becomes wrong in 2027 — derive it from `shopInfo.founded`;
  "© 2026" in the footer — derive from the build year; "15K+ Happy Riders" and
  "2000+ Bikes Sold" (Home) have no source anywhere in the repo — either source them or
  drop them. Unsupported figures on a public site are a trust and legal problem, not just
  a maintenance one.

- [ ] **7. Serve a real 404** — [Review #10, medium] + [Roadmap] — *S–M*
  Unknown URLs currently return HTTP 200 with the home page's title, description, and
  canonical (confirmed live on a junk image URL), so crawlers see home-page duplicates
  under junk addresses. Add a Netlify `404.html` with a true 404 status, and give unknown
  routes their own metadata in `src/pageMeta.ts` instead of falling back to the home entry.

## Q1–Q2 — Security hardening

- [ ] **8. Complete the security headers** — [Review #8, medium] — *M*
  `public/_headers` and the dev plugin ship five headers but omit the two that matter
  most: `Content-Security-Policy` and `Strict-Transport-Security`. A strict CSP must
  allowlist MailerLite and Google Fonts (both load in `index.html`). Start CSP in
  report-only mode, confirm nothing breaks, then enforce. Also drop `X-XSS-Protection` —
  obsolete in modern browsers; recommended to remove rather than continue.

- [ ] **9. Move IndexNow state out of `node_modules`** — [Review #9, medium] — *S*
  `plugins/indexnow.ts` stores its "last pinged" state in `node_modules/.indexnow-state.json`,
  which `npm ci` deletes — when the state is missing the plugin treats every URL as
  changed and pings the whole site each build. Store the state outside the dependency
  tree, or derive change status from the content dates added in task 2 (which solves it
  with no state file at all).

## Q2 — Cleanup sweep (one pass)

- [ ] **10. Delete dead code and stale files** — [Review #11, low] — *S*
  In one commit: `src/components/LoadingSpinner.tsx` (never imported); `formatPhoneNumber`
  in `src/utils/helpers.ts`, `featuredAnswers` in `src/answers.ts`, and `getTopicLabel` in
  `src/answersData.ts` (no callers); remove the removed `src/services.ts` from the
  IndexNow watch list in `plugins/indexnow.ts` (the guarded stat silently hides real
  changes); delete `.bolt/config.json` + `.bolt/prompt` (tool scaffolding); delete
  `public/sitemap.xml` (a hand-written copy with 2026-01-19 dates that misleads — the
  build generates the real one into `dist/`).

- [ ] **11. Move product prices to validated data** — [Review #7, medium] — *S–M*
  Product prices are hardcoded strings (`'$6,799'`) in `src/products.ts` while service
  prices live in validated `content/service-prices.json`. Give products the same
  treatment — numeric prices plus a formatter — so the catalog can be build-validated and
  stay in sync with the point of sale.

- [ ] **12. Accessibility details beyond contrast** — [Review #12, low] — *S–M*
  `PhoneModal`: add `role="dialog"`, `aria-modal="true"`, and a body scroll lock (the
  focus trap already works; screen-reader users just aren't told a dialog opened).
  Mobile menu: give the panel an `id`, add `aria-controls` to the button, and move focus
  into the open panel. `Layout.tsx`: use the shared `scrollToSection` helper from
  `src/utils/helpers.ts` instead of a private re-implementation — two copies will drift.

- [ ] **13. Tighten `CommonQuestions` typing** — [Review #13, low] — *S*
  It accepts `topics: string[]` and special-cases the literal `'featured'` at runtime;
  type it `(Topic | 'featured')[]` so the compiler catches mistakes, matching the pattern
  the rest of the codebase already follows.

## Q2–Q3 — Quality infrastructure

- [ ] **14. Add parser tests** — [Review #14, low] + [Roadmap: Testing infrastructure] — *M*
  The answer-frontmatter and service-price parsers gate every deploy but have no tests —
  a regression there fails a production build. A small Vitest suite over fixtures (valid
  file, missing field, duplicate slug, bad date, unknown related slug, non-numeric price)
  pays for itself quickly, and is the natural first slice of the broader
  testing-infrastructure item (Vitest → pre-commit hooks → E2E).

- [ ] **15. Migrate components to theme tokens** — [Review #3] + [Roadmap] — *M*
  `src/theme.ts` exists but is imported nowhere; 118 hardcoded hex values remain. Do this
  alongside task 3 so the contrast-corrected shades land as tokens rather than as more
  hardcoding.

- [ ] **16. Convert product images to WebP** — [Roadmap] — *S–M*
  The five product PNGs total 9.6 MB. Convert to 1200px WebP q82 (~97% smaller), update
  `src/products.ts`, remove the originals once verified. Natural to combine with task 1
  (same five images) — conversion command is in the README's image guide.

---

## Recurring — content operations (non-code, all year)

- [ ] **Quarterly answers accuracy pass — next due January 2027** — [Roadmap] — *S*
  Re-check all 24 answer pages against reality (prices, turnaround, e-bike system
  support, policies); prices must match `content/service-prices.json`. The deliberately
  hedged answers — e-bike diagnostic fee, repair turnaround, loaner/pickup, kids'
  trade-in — are the ones to confirm first.
- [ ] **Refresh customer reviews (quarterly)** — see `reviews-update-guide.md` — January
  is a scheduled refresh month; pick 8–12 recent Listen360 reviews and update the count.
- [ ] **Verify service prices against the POS** — [Roadmap] — *S* — confirm all 12
  package names + prices, the two "plus parts" notes, and per-row turnarounds.
- [ ] **Fill in `content/about.md` owner details** — [Roadmap] — *S* — the owner's name
  is not recorded anywhere on the site; add it and sync the About page.
- [ ] **Validate /services structured data at validator.schema.org** — [Roadmap] — *S* —
  confirm the 12 Service/Offer blocks parse cleanly (the Rich Results Test is not the
  target validator for these).
- [ ] **Verify the Netlify primary domain is www** — [Roadmap] — *S* — apex must 301
  to www.
- [ ] **Align NAP across Google Business Profile, Yelp, Instagram** — [Roadmap] — *S* —
  hours currently disagree across the three (Yelp Tue–Sat 12–6, Instagram M–Sa 10–6,
  website Tue–Sat 11–6 + Sun 12–5).

## Mid-2027 — the two feature pages

Full build spec: `features-implementation-guide.md`; the content to gather first is its
§9 checklist (route URLs + uploaded, public YouTube videos).

- [ ] **Local Rides page (`/rides`)** — *M* — 3–5 evergreen staff-favorite routes with
  distance, difficulty, surface, and a mapping-service link.
- [ ] **Maintenance Video Guides page (`/maintenance`)** — *M* — embedded YouTube how-to
  videos grouped by category, with HowTo structured data.

## Mid–late 2027 — trust, compliance, growth

- [ ] **Cookie consent banner** — *S* — needed before analytics; MailerLite (installed
  October 2026) may set cookies today.
- [ ] **Privacy policy page (`/privacy`)** — *S* — cover the contact form, MailerLite,
  and whatever analytics is added; footer link.
- [ ] **Terms and conditions page (`/terms`)** — *S* — site usage terms, service/product
  disclaimers; footer link.
- [ ] **Analytics installation** — *S* — GA4 or a privacy-friendly option
  (Plausible/Fathom), after the cookie banner.
- [ ] **Contact form with error states + `/thank-you` confirmation page** — *M* —
  re-add only with the full error-state UX specified in the site audit.
- [ ] **Manual testing checklist** — *M* — browser compatibility, mobile devices,
  accessibility steps; partially covered by the README post-deploy checklist.
- [ ] **Polish backlog** — *S each* — self-host or preload Montserrat; replace og-image
  with a storefront/bike photo; richer image alt text; verify sticky mobile CTA across
  pages; decide on fuller non-Home navigation after the feature pages ship.
- [ ] **Larger bets** (as capacity allows; detail in `ROADMAP.md`) — catalog filtering
  and search, product image gallery, Google Maps embed, image lazy loading, service
  booking, blog, e-bike landing page, dynamic OG images.

---

## Suggested sequencing

1. **Q1:** tasks 1–7 — small changes that clear every blocking/high review finding.
2. **Q1–Q2:** security (8–9), then the cleanup sweep (10–13) in one pass.
3. **All year:** content operations run in parallel — they are non-code.
4. **Mid-year:** the two feature pages, then compliance/analytics (cookie banner →
   privacy/terms → analytics), testing infrastructure, and the backlog.
