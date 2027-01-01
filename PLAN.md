# Plan — Haymarket Bicycles Website

All open work, in one place: the remaining findings from the December 2026 external code
review plus every planned feature. Completed work and fix notes are at the bottom of this
file and in detail in `CHANGELOG.md`.

**Effort:** S = under 1 hour · M = 1–4 hours · L = 4+ hours or multiple sessions
**Source tags:** [Review #N] = item N in the December 2026 code review · [Roadmap] = carried over from the old `ROADMAP.md`

---

## Q1 — Code-review fixes (do first)

Ordered by the review's own suggested sequence. Items 1–7 are done (see Completed below).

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
- [ ] **Larger bets** (as capacity allows) — catalog filtering and search, product image
  gallery, Google Maps embed, image lazy loading, service booking, blog, e-bike landing
  page, dynamic OG images.

---

## Completed — January 2027

- **16. Convert product images to WebP** — [Roadmap] — the five catalog photos went from
  9.4 MB of PNG to 279 KB of 1200px WebP at quality 82 (97.1% smaller), references updated
  in `src/products.ts`, originals removed, and all five verified in the built site at
  mobile and desktop widths. Full detail is in `CHANGELOG.md`.

## Completed — December 2026 (code-review fixes 1–7)

All seven findings from the December 2026 review's Q1 sequence shipped on 2026-12-27;
full fix detail for each lives in the matching `CHANGELOG.md` entry.

- [x] **1. Product images on Catalog fixed** — [Review #1, blocking] — root-relative
  image paths + width/height/lazy-loading attributes on the product card.
- [x] **2. Real content dates replace build-date freshness signals** — [Review #2, high]
  — `prices_updated` in the services JSON, `updated` frontmatter for answers,
  hand-maintained `lastmod` for the three static pages, newest-answer derivation for the
  Answers index/topics. No build-date fallback remains in the sitemap.
- [x] **3. CTA contrast fixed to WCAG AA** — [Review #3, high] — white-on-lime →
  `#4C7A22` (5.10:1), white-on-orange → `#B84E19` (5.07:1), matching hovers, darkened
  text-on-white, dark icons on bright fills.
- [x] **4. Store-hours badge computed after load** — [Review #4, high] — neutral
  prerender placeholder, Open/Closed computed on mount, re-checked every 60 seconds.
- [x] **5. All shop details routed through `shopInfo`** — [Review #5, medium] — one-file
  edits for phone/address/email everywhere, including the error boundary and 404 page.
- [x] **6. Time-bomb copy removed** — [Review #6, medium] — "since 2007" hero,
  derived years-of-service, footer year from build date, unsourced marketing claims
  removed.
- [x] **7. Real 404 status with a dedicated page** — [Review #10, medium] + [Roadmap] —
  `dist/404.html` generated at build with its own meta + noindex + no structured data;
  `_redirects` is a single `/*  /404.html  404` rule (known routes are real static files
  and win over redirects).

Earlier completed work: the full history lives in `CHANGELOG.md`. The old `ROADMAP.md`
was merged into this file on 2026-12-27 to end the two-list sync problem; its remaining
open items are the [Roadmap]-tagged entries above.
