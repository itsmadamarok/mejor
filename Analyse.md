# Analyse.md — Phase 0 Audit of mejoriptv.org

**Project:** mejoriptv.org (Next.js · Tailwind CSS · custom CSS)  
**Target market / language:** Spain · Spanish (`es`)  
**Audit date:** 2026-12-05  
**Scope:** Technical, performance, Google Search Console (GSC), Seobility and SEO audit. **Audit only — no project file was modified.**  
**Target:** Seobility on-page score ≥ 92 % (currently 71 %). This is a target, not a guarantee.

---

## 0. How this audit was done (evidence sources)

| Source | What was used | Status |
|---|---|---|
| Source code (working copy, branch `main`) | All files under `app/`, `lib/seo.ts`, `lib/blog.ts` (metadata/structure only), configs | Read-only |
| Protected data files | `lib/canales-data.ts` (only interfaces, helper functions, category slugs and category-level SEO fields), `lib/channels.ts`, `lib/epg.ts` (only export names) | **Channel lists, EPG and catalogue data not opened or reproduced** |
| Existing production build `.next/` (BUILD_ID dated 2026-09-08) | Per-route JS sizes, prerendered HTML (headings, anchors, canonicals, JSON-LD, SSR text) | Read-only. Matches Seobility's homepage figures closely (156.3 KB vs 158.4 KB HTML, 42 headings, 39 `<strong>`), so it is a reliable proxy |
| Live site (read-only `HEAD`/`GET` requests) | Redirect behaviour, response headers, live `robots.txt` and `sitemap.xml`, status of a few URLs | Read-only |
| GSC exports (8 workbooks in `C:\Users\Admin\Downloads`) | All 8 files found and parsed individually | ✅ All available |
| Seobility | Figures supplied in the brief (no raw export file supplied) | Partially verified against build HTML |
| Google Search Central docs | Structured data, review snippets, HowTo/FAQ changes, spam policies | See §11 references |

**Evidence labels used throughout:** **[CONFIRMED]** = proven by code, build output, live response or GSC data · **[LIKELY]** = strong evidence, not proven · **[UNVERIFIED]** = needs measurement or data that was not supplied.

---

## 1. Executive Summary

The site has a **severe indexing and visibility collapse**, not just an on-page score problem.

* GSC "Indexed" pages fell from **21 (13–20 Sep) → 12 (21 Sep) → 5 (4 Oct) → 4 (23 Oct) → 3 (6 Nov – now)**, while "Not indexed" rose from 6 to 30.  
* Daily impressions fell from **~121/day (6–20 Sep)** to **~6/day (12 Oct – 26 Nov)** and the impression-weighted average position went from **~14 to ~58**. 68 % of all 3-month clicks (72/106) were earned in the first 15 days.
* Several pages that *earned clicks* (`/planes`, `/opiniones`, `/canales/espana`, `/canales/latinoamerica`, the IBO Player guide with 729 impressions) are now **"Crawled – currently not indexed"**.

No single "noindex" or robots block explains this — `robots.txt` and meta robots allow indexing. The code shows a **cluster of quality and trust signals** that, together, very plausibly explain why Google stopped indexing most URLs:

1. **Misleading, site-wide structured data** — the root layout injects a `Product` with an `AggregateRating` (4.9 / 1 280) and **outdated prices (25/35/49/110/150 €)** plus an `FAQPage` and a homepage-URL `WebPage` into **every URL**, including legal pages and the 404 page. Three different review counts exist in the code (1 280, 12 450 and "+10.000"). [CONFIRMED in code/build]
2. **Heavy keyword stuffing** — the homepage source interpolates the three focus keywords **86 times** (FAQ page: 124, T&C: 69, privacy: 58), with 39 `<strong>` tags and keyword-filled headings and anchors. [CONFIRMED]
3. **Wrong language signals on the whole blog** — `/soporte` and all `/soporte/[slug]` articles are Spanish content inside a **Dutch template**: Dutch UI text, Dutch meta description on the hub, `hreflang="nl-NL"/"nl-BE"`, `og:locale=nl_NL`, schema `inLanguage: nl-NL`, Dutch dates. [CONFIRMED]
4. **Canonical / duplicate problems** — `/atencion-al-cliente` (and the 404 page) inherit the **homepage title and homepage canonical**; channel pages inherit the homepage `og:url`. [CONFIRMED in build HTML]
5. **Templated blog content** — 12 posts with an identical structure (5 H2 / 3 H3 / 3 H4 / 4 images), the same date, a generic author, and keyword-targeted titles; 5 newer posts have **all 20 images returning 404 in production**. [CONFIRMED]
6. **www not redirected** — `https://www.mejoriptv.org/` returns **200** (Vercel) instead of a 301/308 to the apex; this is Seobility's "Server 0 %" and GSC's "Alternate page with proper canonical tag". [CONFIRMED live]

Additional high-impact technical problems: the homepage is a single client component that ships the **full HTML of every blog article** to the browser (211 KB route chunk, ~698 KB total JS uncompressed); the hero/H1 and 27 other blocks are server-rendered at `opacity:0`; pricing is not in the homepage's server HTML; **prices disagree in 5 places**; WhatsApp order links point to three different destinations with inconsistent formats; and the **production deployment is not reproducible from Git** (live sitemap and blog content differ from `HEAD`).

**Must-check outside the code (data not supplied):** GSC **Manual Actions** and **Security issues** reports, URL Inspection of the 3 indexed URLs, and any legal removal notices. A manual action for spammy structured data or pure spam would change the priority order of the plan.

**Issue count:** 70 issue IDs documented in §16 (9 Critical, 19 High, 25 Medium, 17 Low), all backed by code, build, live or GSC evidence, plus 12 open questions in §17 that need data or owner confirmation.

**Seobility 92 %+:** realistic for the on-page categories (Page Structure, Links, Page Quality, Server) once Phases 1–3 are done. **External Factors (3 %) cannot be fixed with code** — it depends on backlinks (2 backlinks, 1 referring domain).

---

## 2. Project Architecture Overview

| Item | Finding | Evidence |
|---|---|---|
| Framework | **Next.js 15.5.19** (installed; `package.json` `^15.4.9`), **App Router** (`app/`) | `node_modules/next/package.json` |
| React | 19.2.7 | `node_modules/react/package.json` |
| Styling | **Tailwind CSS 4.1.11** via `@tailwindcss/postcss`; `app/globals.css` contains only `@import "tailwindcss"` plus one keyframe; most styling is arbitrary-value utility classes in TSX; `<style jsx global>` in `FloatingWhatsApp.tsx` | `postcss.config.mjs`, `app/globals.css` |
| Hosting | **Vercel** (response header `Server: Vercel`, `X-Vercel-Cache: HIT`, HSTS enabled, Brotli) | live headers |
| Build output | `output: 'standalone'` (Vercel ignores this, harmless) | `next.config.ts` |
| Origin | Project scaffolded from a **Google AI Studio applet** (`package.json` name `ai-studio-applet`, `metadata.json` "MariniosIPTV Dashboard", README) and from a **Dutch IPTV template** (Dutch strings, `nl-NL` locale, `/pakketten`, "omniptv-*" asset names) | files listed |
| Fonts | `next/font/google`: Poppins (5 weights) + Montserrat (6 weights × normal/italic) | `app/layout.tsx:12-25` |
| Analytics | `@next/third-parties/google` `GoogleAnalytics` in root layout | `app/layout.tsx:354` |
| Data | Static TS modules: `lib/blog.ts` (12 posts, ~252 KB, HTML strings), `lib/canales-data.ts` (6 categories — protected), `lib/seo.ts` (constants + metadata helper) | |
| Routes | 13 static routes + `/canales/[slug]` (6 slugs) + `/soporte/[slug]` (12 slugs), `robots.ts`, `sitemap.ts`, `not-found.tsx` | `app/` |
| Order flow | No checkout/payment code in repo. Orders/trials are sent to WhatsApp-like external links (see §14, TECH-09) | grep |
| APIs / auth | None in the repo (`robots.ts` disallows `/api/`, but no `app/api` exists) | |

### 2.1 Route inventory and rendering mode

| URL | File(s) | Server/Client | Metadata source | Prerendered |
|---|---|---|---|---|
| `/` | `app/page.tsx` | **Client** (`'use client'`, whole page) | `app/layout.tsx` | Yes |
| `/planes` | `app/planes/page.tsx` + `layout.tsx` | Client page, server layout | layout | Yes |
| `/instalacion` | `app/instalacion/page.tsx` + `layout.tsx` | Client page | layout | Yes |
| `/opiniones` | `app/opiniones/page.tsx` + `layout.tsx` | Client page | layout | Yes |
| `/preguntas-frecuentes` | `page.tsx` + `layout.tsx` | Client page | layout | Yes |
| `/sobre-nosotros` | `page.tsx` + `layout.tsx` | Client page | layout | Yes |
| `/atencion-al-cliente` | `page.tsx` only | Client page | **none → inherits homepage** | Yes |
| `/soporte` | `app/soporte/page.tsx` | Server | page | Yes |
| `/soporte/[slug]` | `app/soporte/[slug]/page.tsx` | Server, `generateStaticParams` | `generateMetadata` | Yes |
| `/canales/[slug]` | `app/canales/[slug]/page.tsx` | Server, `generateStaticParams` | `generateMetadata` | Yes |
| `/politica-de-garantia`, `/politica-de-privacidad`, `/politica-dmca`, `/terminos-y-condiciones` | `page.tsx` | Server | `generateSEOMetadata()` | Yes |
| 404 | `app/not-found.tsx` | Client | inherits homepage | — |

### 2.2 Components (`app/components/`)

All 14 components are Client Components. `Header`, `Footer`, `FloatingWhatsApp`, `loading` (route progress bar) are mounted on every page via `app/layout.tsx`. `GlobalServerMap.tsx` is **not used anywhere** (dead code that pulls in `react-simple-maps`).

---

## 3. Current Technical Health

| Area | Status | Summary |
|---|---|---|
| Crawlability (robots/meta robots) | 🟢 | `robots.txt` allows all except `/api/`; every page has `index, follow`. No accidental `noindex`. |
| HTTPS / HSTS / compression | 🟢 | http→https 308, HSTS 2 years, Brotli, Vercel edge cache. |
| Host canonicalisation | 🔴 | `www` serves 200 (no redirect). |
| Canonicals | 🟠 | Correct on most pages; wrong on `/atencion-al-cliente` and 404. |
| Sitemap | 🟠 | Duplicate URL, missing URLs, meaningless `lastmod`. |
| Structured data | 🔴 | Site-wide misleading Product/AggregateRating, duplicates, deprecated types, wrong language. |
| Language/locale | 🔴 | Blog in Dutch template; Dutch number/date locale. |
| Content quality signals | 🔴 | Keyword stuffing, templated posts, conflicting claims. |
| Performance (code-level) | 🟠 | Client-only homepage, blog HTML in JS bundle, opacity-0 SSR, 25 font files. Field data not supplied. |
| Accessibility | 🟠 | aria-hidden focusables, empty links, no reduced-motion handling, tiny text sizes. |
| Build/deploy hygiene | 🔴 | Production ≠ Git HEAD; uncommitted `lib/blog.ts`; ESLint ignored in builds; unused deps. |
| Pricing consistency | 🔴 | 5 different price sources, none match the approved table. |

---

## 4. Google Search Console Performance Analysis

### 4.1 Files examined

| # | File | Content | Period |
|---|---|---|---|
| 1 | `mejoriptv.org-Performance-on-Search-2026-12-05.xlsx` | Performance — **last 7 days** | 27 Nov – 3 Dec 2026 |
| 2 | `mejoriptv.org-Performance-on-Search-2026-12-05 (1).xlsx` | Performance — **last 3 months** | 6 Sep – 3 Dec 2026 (89 daily rows) |
| 3 | `mejoriptv.org-Coverage-2026-12-05.xlsx` | Page indexing summary + daily indexed/not-indexed chart | 5 Sep – 29 Nov 2026 |
| 4 | `…Coverage-Drilldown-2026-12-05.xlsx` | Crawled – currently not indexed (22 URLs) | |
| 5 | `…Coverage-Drilldown-2026-12-05 (1).xlsx` | Alternate page with proper canonical tag (1) | |
| 6 | `…Coverage-Drilldown-2026-12-05 (2).xlsx` | Discovered – currently not indexed (4) | |
| 7 | `…Coverage-Drilldown-2026-12-05 (3).xlsx` | Page with redirect (2) | |
| 8 | `…Coverage-Drilldown-2026-12-05 (4).xlsx` | Not found (404) (1) | |

Note: the brief labels file 1 as the 3-month report and file 2 as the 7-day report; the actual contents are the reverse (verified by their "Filters" sheets). Data was analysed by content, not by file name.

### 4.2 Three-month report (6 Sep – 3 Dec 2026)

Totals verified: **106 clicks · 2 655 impressions · CTR 3.99 % · 89 daily rows** (matches brief).

**Trend by phase** (computed from the daily chart):

| Phase | Days | Clicks | Impressions | Impr./day | CTR | Avg. position (impr.-weighted) |
|---|---:|---:|---:|---:|---:|---:|
| 6 – 20 Sep | 15 | 72 | 1 821 | 121.4 | 3.95 % | 14.0 |
| 21 Sep – 11 Oct | 21 | 21 | 504 | 24.0 | 4.17 % | 14.3 |
| 12 Oct – 26 Nov | 46 | 9 | 273 | 5.9 | 3.30 % | 58.0 |
| 27 Nov – 3 Dec | 7 | 4 | 57 | 8.1 | 7.02 % | 50.7 |

The two step-downs (≈21 Sep and ≈4–12 Oct) coincide exactly with the drops in indexed pages in the Coverage chart (21→12 on 21 Sep; 12→5 on 4 Oct). The collapse is an **indexing** problem first and a ranking problem second.

**Pages** (22 rows; sums 109 clicks / 2 747 impressions because page and query aggregations differ in GSC):

| Page | Clicks | Impr. | CTR | Pos. | Current index status (drilldowns) |
|---|---:|---:|---:|---:|---|
| `/` | 32 | 992 | 3.2 % | 33.7 | Indexed (still receives impressions) |
| `/canales/kids` | 17 | 89 | **19.1 %** | 8.1 | Not in any "not indexed" list → probably one of the 3 indexed URLs [UNVERIFIED] |
| `/soporte/instalar-ibo-player-pro-smart-tv-firestick` | 15 | **729** | 2.1 % | 7.6 | **Crawled – not indexed** (last crawl 6 Sep) |
| `/opiniones` | 11 | 62 | 17.7 % | 10.3 | **Crawled – not indexed** |
| `/planes` | 7 | 76 | 9.2 % | 26.2 | **Crawled – not indexed** |
| `/soporte/suscripcion-iptv-deportes-4k-laliga-f1-ufc` | 6 | 57 | 10.5 % | 14.3 | **Crawled – not indexed** |
| `/canales/espana` | 5 | 44 | 11.4 % | 23.4 | **Crawled – not indexed** |
| `/canales/latinoamerica` | 4 | 77 | 5.2 % | 17.3 | **Crawled – not indexed** |
| `/soporte/las-5-mejores-aplicaciones-…-firestick` | 3 | 211 | 1.4 % | 12.0 | **Crawled – not indexed** |
| `/soporte/comprar-iptv-xtream-codes-seguro` | 3 | 68 | 4.4 % | 12.9 | **Crawled – not indexed** |
| `/soporte/solucionar-cortes-y-lag-en-iptv` | 2 | 215 | 0.9 % | 9.2 | **Crawled – not indexed** |
| `/atencion-al-cliente` | 2 | 19 | 10.5 % | 17.8 | **Crawled – not indexed** |
| `/soporte/lista-m3u-vs-xtream-codes` | 1 | 45 | 2.2 % | 10.6 | **Crawled – not indexed** |
| `/canales/internacional` | 1 | 10 | 10 % | 14.0 | **Crawled – not indexed** |
| `/soporte/como-elegir-…-sin-cortes` | 0 | 17 | 0 % | 29.2 | **Crawled – not indexed** |
| `/instalacion` | 0 | 14 | 0 % | 13.5 | **Crawled – not indexed** |
| `/soporte` | 0 | 7 | 0 % | 42.6 | **Crawled – not indexed** |
| `/politica-de-garantia` | 0 | 6 | 0 % | 4.3 | **Crawled – not indexed** |
| `/preguntas-frecuentes` | 0 | 6 | 0 % | 8.8 | **Crawled – not indexed** |
| `http://mejoriptv.org/` | 0 | 1 | 0 % | 2.0 | Page with redirect |
| `/terminos-y-condiciones` | 0 | 1 | 0 % | 11.0 | **Crawled – not indexed** |
| `/politica-de-privacidad` | 0 | 1 | 0 % | 13.0 | Not listed |

**Devices:**

| Device | Clicks | Impr. | CTR | Position |
|---|---:|---:|---:|---:|
| Mobile | 73 | 1 686 | 4.33 % | 12.3 |
| Desktop | 28 | 929 | 3.01 % | **32.6** |
| Tablet | 5 | 40 | 12.5 % | 10.4 |

**Desktop investigation.** Desktop's lower CTR is explained mainly by its much worse average position (32.6 vs 12.3), not by a desktop-specific defect. The GSC export does not cross-tabulate device × page/query, so the cause of the position gap cannot be proven. Likely contributors: (a) desktop impressions skewed toward broad, competitive homepage queries ("mejor iptv", "best tv") at deep positions — impressions at position ~30–60 have near-zero CTR on any device; (b) Google uses mobile-first indexing, so no desktop-only rendering issue can lower desktop rankings by itself. Code review found **no desktop-only rendering, layout or crawl defect**. Desktop-specific UX points (very tall `min-h-[85vh]` hero, desktop-only `lg:-translate-y-4` card offset, CTA labels like "Mejor IPTV España - Ver Planes") are UX/CTR matters, not ranking causes. **[Next step: in GSC, filter Performance by Device = Desktop and compare Pages and Queries tabs with Mobile.]**

**Countries:** Spain dominates (74 clicks / 2 125 impr., pos 20.8). Latin-American countries generate small but higher-CTR traffic (Argentina 27 % CTR, El Salvador 16 %), largely from `/canales/latinoamerica` and `/canales/kids` type queries. US (53 impr.) and Peru (53 impr.) have 0 clicks. Since the target is Spain, no change for LatAm is recommended beyond correct `es` language signals; do **not** add `es-MX`/`es-AR` hreflang without separate localised pages.

**Search appearance:** **Review snippet: 1 460 impressions / 51 clicks (pos 9.95)**; Product snippets: 18 impr. / 3 clicks. This means Google *was* showing star ratings from the site's own `AggregateRating` markup. Those ratings are self-declared, appear on pages that show no reviews (legal pages, blog), and conflict with each other (§12). Under Google's review-snippet guidelines this is the type of markup that can lead to a structured-data manual action or loss of trust. **Do not try to "protect" this appearance; it should be removed or made truthful.**

**Queries** (179 rows; only 27 of 106 clicks are attributed to visible queries — the rest are anonymised):

| Segment | Queries | Clicks | Impr. | Avg. pos. |
|---|---:|---:|---:|---:|
| Brand (`mejoriptv`, `mejorsiptv`) | 2 | 17 | 83 | ~9–21 |
| Generic "mejor … iptv …" | 43 | 1 | 549 | 36.6 |
| "suscripción iptv …" | 16 | 0 | 234 | 19.1 |
| IBO Player / Fire Stick how-to | 22 | 1 | 93 | **9.2** |
| "best tv / best-tv" (brand confusion, not relevant) | 4 | 0 | 40 | 29–55 |
| Queries at position ≤ 10 with 0 clicks | 44 | 0 | 151 | ≤10 |

Two queries contain third-party broadcaster names; they are not reproduced here and must not be targeted (trademark/copyright risk).

### 4.3 Seven-day report (27 Nov – 3 Dec 2026) — analysed separately

* **4 clicks · 57 impressions · CTR 7.0 %**. Only **one page** has data: the homepage (4 clicks / 57 impr., pos 50.7).  
* Devices: Mobile 3 clicks / 23 impr. (pos 38.8); Desktop 1 / 34 (pos 58.7). No tablet data.  
* Countries: Spain 4 / 54; Morocco 0 / 2; France 0 / 1.  
* Queries: 20 rows; only `mejoriptv` (brand, pos 6.7, 1 click) and "iptv 4k" (pos 56, 1 click) produced clicks. Generic queries rank at 43–98.  
* No search appearance rows (the review snippet no longer appears).  
* **Interpretation:** the site is effectively visible only for its brand name and through the homepage. Every other page is out of the index.

---

## 5. Search Queries and Page Opportunities

These are opportunities **only after** indexing is restored (§6). None justifies changing a successful page's core content.

| Opportunity | Evidence | Recommended action (phase) | Risk |
|---|---|---|---|
| IBO Player guide (`/soporte/instalar-ibo-player-pro-smart-tv-firestick`) | 729 impr., pos 7.6, CTR 2.1 %; 22 related queries at pos ~9 | Restore indexability (Spanish template, correct hreflang/locale), fix truncated `<title>` (currently cut to 57 chars + "…"), add correct `Article` schema. Keep content and URL unchanged. (P3) | Low |
| `/canales/kids` | 19 % CTR, pos 8 — best performer | **Do not change content or title.** Only technical fixes that apply to all channel pages (og:url, schema), tested carefully. (P3) | Changing it is the main risk |
| `/opiniones` | 17.7 % CTR, pos 10 | Keep page; fix schema truthfulness and the `/pakketten` broken link. (P1/P3) | Medium (rating removal may reduce snippet CTR; necessary) |
| `/solucionar-cortes-y-lag-en-iptv`, `/las-5-mejores-aplicaciones…` | 215 and 211 impr., CTR ≤ 1.4 % at pos 9–12 | Rewrite only `<title>`/meta description for clarity, no truncation (authorized text change). (P3) | Low |
| "suscripción iptv españa" cluster | 234 impr., pos 19, 0 clicks | `/planes` is the natural target — restore indexing; make pricing visible in server HTML; unique non-stuffed copy. (P1/P3) | Low |
| Generic "mejor iptv españa" | 549 impr., pos 36.6 | Homepage. Improvement depends mostly on de-stuffing and trust signals, then backlinks. Do not add more keyword repetitions. (P3 + external) | — |
| Brand confusion ("best tv", "mejorsiptv") | 55 impr., 0 clicks | No action needed. | — |

---

## 6. Indexing Problems and URL-by-URL Investigation

### 6.1 Coverage summary

| Issue | Source | Pages | Validation |
|---|---|---:|---|
| Crawled – currently not indexed | Google systems | 22 | Not started |
| Discovered – currently not indexed | Google systems | 4 | Not started |
| Page with redirect | Website | 2 | Not started |
| Not found (404) | Website | 1 | Not started |
| Alternate page with proper canonical tag | Website | 1 | Not started |

Indexed-page history: 21 → 12 → 5 → 4 → **3**. Total known URLs ≈ 33.

### 6.2 Site-level root-cause analysis for "Crawled – currently not indexed"

"Crawled – currently not indexed" means Google fetched the page and decided not to index it. It is a **quality/priority decision**, not a technical block. Robots, `noindex`, status codes and canonicals were checked; for 20 of the 22 URLs they are correct. The following site-wide signals are the most likely causes, in estimated order of impact:

| # | Signal | Evidence | Confidence |
|---|---|---|---|
| A | Misleading/site-wide structured data (Product + AggregateRating + outdated Offers on every URL; conflicting rating counts; deprecated/duplicated types) | §12 | [CONFIRMED present] — impact [LIKELY] |
| B | Keyword stuffing across templates (86–124 keyword interpolations per page source, keyword-stuffed headings/anchors/alt texts) | §11.3 | [CONFIRMED present] — impact [LIKELY] |
| C | Templated, near-identical blog posts with keyword-targeted titles, identical dates and generic author; Dutch template around Spanish text | §13 | [CONFIRMED present] |
| D | Wrong language/locale signals (`hreflang nl-NL/nl-BE`, `og:locale nl_NL`, schema `inLanguage nl-NL`, Dutch UI) on `/soporte` and all articles | §11.6 | [CONFIRMED] |
| E | Duplicate/canonical confusion (`/atencion-al-cliente` = homepage title + canonical; homepage `WebPage` schema on every URL) | §6.3 | [CONFIRMED] |
| F | Low site authority (young domain — first commit 2026-09-06; 1 referring domain) in a niche with legal sensitivity | Seobility, Git | [LIKELY contributing] |
| G | Possible manual action or legal removals | **Not supplied** | [UNVERIFIED — must be checked first] |

Google's spam policies explicitly list keyword stuffing and scaled content abuse, and structured-data guidelines allow manual actions for misleading markup (see §11 references).

### 6.3 URL-by-URL classification

Legend: **SI** = Should be indexed · **SNI** = Should not be indexed · **INV** = Requires investigation · **RED** = Redirect required · **CAN** = Canonical configuration issue · **CQ** = Content-quality issue requiring authorized content review.

| URL | GSC status (last crawl) | Technical finding | Classification | Action |
|---|---|---|---|---|
| `/planes` | Crawled – not indexed (4 Oct) | Two `Product` blocks (root + layout) with **different, outdated prices** vs visible prices; two `FAQPage`; FAQ answers not in SSR HTML; keyword-heavy copy (37 interpolations) | **SI** + CQ | Fix schema/prices (P1/P3), render FAQ answers server-side, de-stuff copy |
| `/preguntas-frecuentes` | Crawled – not indexed (5 Oct) | **Answers rendered only when an accordion is open** (`app/preguntas-frecuentes/page.tsx:416` `{isOpen && …}`) → SSR HTML contains questions but no answers; 124 keyword interpolations; 2 `FAQPage` blocks on the page (root + page) | **SI** + CQ | Render all answers in DOM (hide with CSS), single FAQPage (or none), de-stuff |
| `/instalacion` | Crawled – not indexed (5 Oct) | Deprecated `HowTo`, duplicate `FAQPage`, `Organization`, `WebPage`; "Consejo Pro" tips only rendered when in view (`app/instalacion/page.tsx:416`) | **SI** + CQ | Simplify schema; render tips server-side |
| `/opiniones` | Crawled – not indexed (4 Oct) | `Product`+`AggregateRating` 1 280 + 2 reviews in schema; visible "4.9 / 1.280+ opiniones" with no verifiable source; **broken link `/pakketten`** (`app/opiniones/page.tsx:493`); local copy of `CONSTANTS` with a different phone number | **SI** + CQ (special handling: review authenticity) | Fix link; reviews/ratings must be genuine and verifiable or removed |
| `/canales/espana` | Crawled – not indexed (3 Oct) | Templated meta description; `og:url` = homepage; data-model fields `pageTitle`/`metaDescription` unused; protected content | **SI** (special handling) | Technical metadata fixes only; content review by authorized person |
| `/canales/latinoamerica` | Crawled – not indexed (2 Oct) | Same as above; **listed twice in sitemap** | **SI** (special handling) | Same + sitemap fix |
| `/canales/internacional` | Crawled – not indexed (5 Oct) | Same template | **SI** (special handling) | Same |
| `/canales/sport` | **Discovered** – not indexed (never crawled) | Same template; 31 duplicate SVG `id="f-es"` in HTML; very large HTML (318 KB) | **SI** (special handling) | Same; reduce HTML weight; internal links |
| `/canales/kids` | Not listed (likely indexed) | Best CTR page | **SI — do not change content** | Only global technical fixes |
| `/canales/films-series` | Not in GSC at all | **Missing from sitemap**; only linked from footer | **SI** / INV | Add to sitemap |
| `/soporte` | Crawled – not indexed (4 Oct) | **Dutch** H1, meta description, OG, Twitter, hreflang `nl-NL`/`nl-BE`, Dutch keywords incl. Dutch competitor brand names | **SI** + CAN (hreflang) | Translate template strings to Spanish; correct hreflang/locale |
| `/soporte/iptv-4k-espana-sin-cortes-guia` | Discovered – not indexed | Added ~Oct 12; **4/4 images 404**; Dutch template; title 69 chars truncated | **SI** + CQ | Restore images; template fixes; content review |
| `/soporte/mejor-iptv-espana-2026-comparativa` | Discovered – not indexed | Same; "comparativa" of providers — review for unverifiable claims | **SI** + CQ | Same |
| `/soporte/mejor-suscripcion-iptv-espana-calidad` | Discovered – not indexed | Same; topic overlaps with homepage/`/planes` (cannibalisation of "mejor suscripción iptv") | INV + CQ | Same; consider consolidation |
| `/soporte/suscripcion-iptv-alta-calidad-verificar` | Crawled – not indexed (14 Oct) | Same template; images 404 | **SI** + CQ | Same |
| `/soporte/iptv-al-mejor-precio-espana-calidad` | Crawled – not indexed (14 Oct) | Same; price talk conflicts with site prices | **SI** + CQ | Same + align with approved prices |
| `/soporte/comprar-iptv-xtream-codes-seguro` | Crawled – not indexed (14 Oct) | Dutch template | **SI** + CQ | Template fixes |
| `/soporte/suscripcion-iptv-deportes-4k-laliga-f1-ufc` | Crawled – not indexed (14 Oct) | Title 96 chars, truncated; third-party competition names in title/keywords (special handling) | **SI** + CQ | Template fixes; authorized content review |
| `/soporte/solucionar-cortes-y-lag-en-iptv` | Crawled – not indexed (11 Oct) | Dutch template | **SI** | Template fixes |
| `/soporte/las-5-mejores-aplicaciones-para-iptv-en-amazon-firestick` | Crawled – not indexed (5 Oct) | Dutch template | **SI** | Template fixes |
| `/soporte/como-elegir-el-mejor-servicio-de-iptv-estable-y-sin-cortes` | Crawled – not indexed (25 Sep) | Dutch template; overlaps with comparativa post | **SI** + CQ | Template fixes; cannibalisation review |
| `/soporte/instalar-ibo-player-pro-smart-tv-firestick` | Crawled – not indexed (**6 Sep**) | Highest-impression article; last crawl before later deploys | **SI — top priority** | Template fixes, then URL Inspection → Request indexing |
| `/soporte/lista-m3u-vs-xtream-codes` | Crawled – not indexed (6 Sep) | Dutch template | **SI** | Template fixes |
| `/atencion-al-cliente` | Crawled – not indexed (5 Oct) | **No metadata → homepage `<title>`, homepage canonical, homepage og:url** (confirmed in build HTML). Google treats it as a duplicate of `/` | **CAN** | Add `layout.tsx` with own metadata + self canonical |
| `/politica-de-garantia` | Crawled – not indexed (4 Oct) | Title 87+ chars with double brand suffix; 29 `<strong>`; 48 keyword interpolations; broken `/contact` link (`:339`) | SI (low value) + CQ | Fix title, link, de-stuff |
| `/terminos-y-condiciones` | Crawled – not indexed (4 Oct) | Title ~100 chars double brand; 69 keyword interpolations | SI (low value) or noindex by choice | Owner decision; fix title |
| `/_next/static/media/4c285fdca692ea22-s.p.woff2`, `/_next/static/media/8888a3826f4a3af4-s.p.woff2` | Crawled – not indexed | Font files — normal, Google never indexes them | **SNI** | No action |
| `http://mejoriptv.org/` | Page with redirect | 308 → `https://mejoriptv.org/` — correct | **SNI** (correct) | No action |
| `http://www.mejoriptv.org/` | Page with redirect | 308 → `https://www.mejoriptv.org/` → **200** (should continue to apex) | **RED** | Single hop to `https://mejoriptv.org/` |
| `https://www.mejoriptv.org/` | Alternate page with proper canonical tag | Serves **200** with canonical to apex (no redirect) | **RED** | 308/301 www → apex in Vercel Domains |
| `https://mejoriptv.org/pakketten` | 404 (crawled 19 Sep) | Linked internally from `app/opiniones/page.tsx:493` (Dutch remnant; "pakketten" = "packages") | **RED** (or fix link) | Change link to `/planes`; optional 301 `/pakketten → /planes` |
| `/sobre-nosotros`, `/politica-dmca` | Not in GSC | Missing from sitemap; footer-linked only | SI / INV | Add to sitemap |

### 6.4 Search Console technical checks — source files

| Check | Result | Source file |
|---|---|---|
| XML sitemap | Generated by `app/sitemap.ts`. Duplicate `/canales/latinoamerica` (lines 425-436 and 437-448); missing `/canales/films-series`, `/atencion-al-cliente`, `/sobre-nosotros`, 4 legal pages; `lastModified: new Date()` for static pages. **Live sitemap differs from repo**: all 24 URLs (incl. blog posts) carry the same build timestamp `2026-10-14T20:14:37Z` | `app/sitemap.ts` |
| robots.txt | Correct; matches live | `app/robots.ts` |
| Canonicals | Root layout sets `canonical: SITE_URL` (`app/layout.tsx:48-54`), inherited by any route without its own `alternates` → `/atencion-al-cliente`, 404 | `app/layout.tsx`, `app/atencion-al-cliente/page.tsx` |
| www / non-www | Not handled in code (no `middleware.ts`, no `redirects()` in `next.config.ts`). Vercel domain config lets `www` serve the site | Vercel project settings |
| HTTP→HTTPS | 308 by Vercel — OK | — |
| Redirect chains | `http://www` → `https://www` (200) — chain ends on the wrong host | Vercel |
| Trailing slash | `/planes/` → 308 `/planes` — OK | — |
| Case | `/PLANES` → 404 — acceptable | — |
| Internal links to redirects/404 | `/pakketten`, `/pricing` ×2, `/contact` → 404 | `app/opiniones/page.tsx:493`, `app/not-found.tsx:58,93`, `app/politica-de-garantia/page.tsx:339` |
| Noindex / robots directives | None blocking; `index, follow` everywhere | `lib/seo.ts:108`, layouts |
| Status codes | All prerendered pages 200; unknown slugs → `notFound()` → 404 | dynamic routes |
| Server rendering | All pages prerendered (SSG). But client pages hide content until hydration (`opacity:0`) or omit it (`isMounted`, `isOpen`, `isInView`) | see §8 |
| Dynamic routes | `generateStaticParams` on both dynamic routes; `dynamicParams` default true (unknown slugs 404 correctly) | — |
| Duplicate URLs | `www` vs apex; `/atencion-al-cliente` vs `/` (metadata duplicate) | — |
| Pagination | None (channel lists use client "show more"; protected — not examined) | — |
| Hreflang | Self-referencing `es-ES` + `x-default` on most pages (acceptable); **`nl-NL` + `nl-BE` on `/soporte` and all articles** — wrong | `app/soporte/page.tsx:30-33`, `app/soporte/[slug]/page.tsx:48-51` |

---

## 7. Seobility Audit Analysis

Seobility tests **one page (homepage)**. Scores are Seobility's own heuristics, not Google ranking factors. Build-HTML cross-check of the homepage: 156.3 KB, 42 headings, 1 H1, 1 duplicated heading, 39 `<strong>`, 49 anchors (10 with empty text), 3 long anchors, 1 572 words.

| # | Seobility finding | Applies to | Root cause (file) | Fix | Phase | Google requirement? |
|---|---|---|---|---|---|---|
| 1 | www/non-www redirect (Server 0 %) | Whole domain | Vercel domain setting; no host redirect in code | Configure `www.mejoriptv.org` → 308 to `mejoriptv.org` in Vercel → Domains (preferred), or `redirects()` with `has: [{type:'host', value:'www.mejoriptv.org'}]` in `next.config.ts` | P1 | Recommended (canonicalisation best practice) |
| 2 | Page title vs content relevance | Homepage | Title terms "Suscripción", "Prueba 24h", "sin Cortes" are weak in visible copy while "Mejor IPTV España" is over-repeated | Align H1/intro copy with title naturally (authorized text) | P3 | No (heuristic) |
| 3 | Duplicate heading texts | Homepage | H3 "Deportes en Directo" appears twice (`app/page.tsx` "Por qué comprar" grid and categories grid) | Rename one | P3 | No |
| 4 | 42 headings | Homepage + all pages | Every card title is an H3; footer uses H3 for "Navegación", "Paquetes de Canales", "Legal" (`Footer.tsx:164,208,227`); comparison table uses H3 for column labels; Pricing uses H2/H3/H4 inside cards; blog teaser cards H3 | Convert decorative/card labels and footer titles to `<p>`/`<div>`/`<span>` with identical classes (no visual change). Target ≈ 15–20 headings | P3 | No (but clean outline helps) |
| 5 | 39 `<strong>` | Homepage (+ legal pages 20–29) | `<strong>` used to colour keywords (`app/page.tsx` 38 + `PricingSection` 1) | Replace styling-only `<strong>` with `<span>` with same classes; keep a few meaningful ones | P3 | No; but relates to keyword stuffing |
| 6 | Repeated anchor texts | All pages | Header desktop + mobile drawer + footer repeat "Inicio/Planes/Instalación/Soporte" (×3) | Normal navigation repetition; reduce by rendering the mobile drawer links only when open (`Header.tsx:193-226`) — also reduces DOM | P2 | No |
| 7 | Anchor texts too long | Homepage, blog | Blog teaser cards wrap category + title + excerpt in one `<a>` (`app/page.tsx` ~line 915); article sidebar "related" cards same | Wrap only the title in the link (or use `aria-labelledby`) keeping the whole card clickable via CSS overlay | P3 | No |
| 8 | Server 0 % | Domain | = #1 (www) | — | P1 | — |
| 9 | External factors 3 % | Domain | 2 backlinks / 1 referring domain / 1 IP | **Not fixable with code.** Requires an external, guideline-compliant digital-PR/link-earning strategy | External | — |

Already correct — **do not change without reason:** Meta Data 100 %, all images have `alt`, response time 0.10 s, HTML size acceptable, valid homepage canonical, `lang="es"`.

**Pages beyond the homepage that will trigger the same Seobility issues** (check in a full Seobility crawl): duplicate double-brand titles on legal pages (`… | Mejor IPTV | Mejor IPTV - Mejor IPTV España 4K`, ~87–104 chars); truncated blog titles ending in "…"; Dutch hreflang; `/atencion-al-cliente` duplicate title/description with homepage; 404 links; `href="#"` social links on every page.

**Score expectation:** fixing #1 lifts Server; #3–#7 lift Page Structure (60 %) and Links (88 %); de-stuffing and content clarity lift Page Quality (82 %). 92 %+ is a realistic *on-page* target. External Factors will remain low until backlinks are earned.

---

## 8. Performance and Core Web Vitals Audit

**No field data (CrUX/PageSpeed/Lighthouse) was supplied.** All CWV statements below are code-level findings; impact must be measured. Bundle sizes are **uncompressed** bytes from the 2026-09-08 build.

### 8.1 Measured (build) facts

| Route | Total JS | Route-specific JS |
|---|---:|---:|
| `/` | **697.9 KB** | **334.4 KB** (page chunk 211 KB) |
| `/instalacion` | 533.2 KB | 169.8 KB |
| `/planes` | 522.6 KB | 159.2 KB |
| `/atencion-al-cliente` | 511.2 KB | 151.4 KB |
| `/sobre-nosotros` | 492.4 KB | 142.2 KB |
| `/soporte` | 483.4 KB | 120.0 KB |
| shared (layout) | 437.1 KB | — |
| CSS (global) | 128 KB (2 files: 106 KB + 22 KB) | |
| Fonts | 25 `woff2` files (624 KB total on disk), 9 preload-flagged | |

### 8.2 Findings

| ID | Finding | Metric | Evidence | Status |
|---|---|---|---|---|
| PERF-01 | Homepage is entirely `'use client'` and imports `blogPosts` from `lib/blog.ts` only to show 3 teaser cards → **the full HTML of all articles is shipped in the homepage JS** (string "IMAGE 1: COVER IMAGE" found in `static/chunks/app/page-*.js`). With 12 posts now (~252 KB source) this has grown since the build | INP, TBT, LCP (main-thread) | `app/page.tsx:2,46,915` | CONFIRMED |
| PERF-02 | `FadeIn`/`FadeInStagger` render `initial={{opacity:0, y:30}}` on the server: **28 elements in the homepage SSR HTML are `opacity:0`**, including the hero block containing the H1. Text is invisible until JS hydrates and the 0.7 s animation runs → LCP delayed | LCP | `app/components/AnimatedSection.tsx`, `app/page.tsx:113` | CONFIRMED (impact needs measurement) |
| PERF-03 | `PricingSection`, `PartnerSlider`, `MovieSlider` render only after `isMounted` (client-only). Pricing is **absent from homepage server HTML** (SEO) and placeholder heights don't match final heights (PartnerSlider placeholder `h-20` vs ~300 px real) | CLS, SEO | `app/page.tsx:157,278-286,296` | CONFIRMED code; CLS score UNVERIFIED |
| PERF-04 | Two infinite `framer-motion` marquees (MovieSlider 3 rows × 24 items = 72 images incl. clones; PartnerSlider 20) animate `x` continuously; no pause off-screen; no `prefers-reduced-motion` | INP, CPU/battery on mobile | `MovieSlider.tsx:65-68`, `PartnerSlider.tsx:42-54` | CONFIRMED |
| PERF-05 | Fonts: Poppins 5 weights + Montserrat 12 variants (6 weights × italic) → 25 files. Montserrat usage should be audited; `preconnect` to `fonts.googleapis.com`/`fonts.gstatic.com` is useless because `next/font` self-hosts | LCP/FCP, bandwidth | `app/layout.tsx:12-25,332-333` | CONFIRMED |
| PERF-06 | Large/unoptimised source images: `structer.webp` 5824×3264 / 616 KB used as OG image (declared 1200×630) and as Organization logo; `profile.webp` 1080×1078 / 649 KB used at 40 px (Next/Image resizes it, but OG/JSON-LD consumers fetch the original) | Social previews, crawl budget | `public/img` | CONFIRMED |
| PERF-07 | Blog article inline `<img>` (4 per post) in `dangerouslySetInnerHTML` HTML: no `width`/`height`, no `loading="lazy"`, not optimised by Next/Image | CLS, LCP on articles | `lib/blog.ts` content | CONFIRMED |
| PERF-08 | Channel pages HTML very large (`/canales/internacional` 332 KB, `/canales/sport` 318 KB) | TTFB/parse, DOM size | build HTML | CONFIRMED (protected content — technical handling only) |
| PERF-09 | `Header` scroll listener not passive and sets state on every scroll event (React bails out on equal values, so cost is small) | INP (minor) | `Header.tsx:14-20` | CONFIRMED (low) |
| PERF-10 | `FloatingWhatsApp` re-renders every 4–6 s forever (bubble cycle) on every page | INP (minor) | `FloatingWhatsApp.tsx:35-59` | CONFIRMED (low) |
| PERF-11 | Mobile drawer and its links are always in the DOM (duplicate nav) | DOM size | `Header.tsx:193-226` | CONFIRMED (low) |
| PERF-12 | Global CSS 128 KB uncompressed for a Tailwind v4 site — high due to many arbitrary values and per-page unique classes | FCP | build CSS | CONFIRMED size; impact UNVERIFIED |
| PERF-13 | Backend: static prerender + Vercel edge cache (`X-Vercel-Cache: HIT`), Brotli, 0.10 s response — **good**. No server-side issues found | TTFB | live headers | CONFIRMED good |

### 8.3 Mobile vs desktop

* **Mobile:** most affected by PERF-01/02/04 (CPU-bound). Hero uses `min-h-[85vh]` with a `priority` background image (`background.webp`, 1600×1066, 96 KB — fine). The LCP element is likely the H1 text block, which is hidden by `opacity:0` until hydration.  
* **Desktop:** same issues, less CPU pressure. No desktop-only performance defect found.

### 8.4 Safe improvements (no design change)

* Convert `app/page.tsx` to a Server Component and move interactive bits into small client islands; pass only `{slug,title,excerpt,image,category}` of 3 posts.  
* Make `FadeIn` render visible content on the server (e.g. animate only after mount, or use CSS animations that start visible; keep the same visual effect after hydration). Exclude above-the-fold hero from entrance animation.  
* Server-render `PricingSection` (keep it a client component for the device toggle, but do not gate it behind `isMounted`); give placeholders the real height.  
* Add `MotionConfig reducedMotion="user"`; pause marquees when off-screen.  
* Reduce font variants to those actually used (to be measured by grep of `font-[family]`/weight classes) and remove the two `preconnect` tags.  
* Add width/height + `loading="lazy"` to article inline images.

All improvements must be **measured before/after** (Lighthouse mobile + desktop, PageSpeed Insights, CrUX if available).

---

## 9. Frontend and Backend Technical Issues

| ID | Issue | Evidence | Priority |
|---|---|---|---|
| TECH-01 | **Production is not built from Git `HEAD`.** `lib/blog.ts` has +1 477 uncommitted lines (5 new posts); live sitemap code (all `lastmod` = build time) differs from `app/sitemap.ts` (blog uses `post.date`); last commit 2026-09-08, last deployment ≈ 2026-10-14 | `git status`, `git diff --stat`, live sitemap | High |
| TECH-02 | `@tailwindcss/typography` installed but **not registered** (Tailwind v4 needs `@plugin "@tailwindcss/typography";` in CSS) → all `prose …` classes on articles do nothing (no `.prose` rule in built CSS) | `app/globals.css`, build CSS | Medium |
| TECH-03 | Unused dependencies: `@google/genai`, `@hookform/resolvers`, `@vnedyalk0v/react19-simple-maps`, `react-simple-maps` (only in unused `GlobalServerMap`), `react-svg-worldmap`, `d3-geo`, `topojson-client`, `swr`, `react-countup`, `class-variance-authority`, `motion` (listed in `transpilePackages` but never imported), `tw-animate-css`; `@next/bundle-analyzer` in dependencies but not configured; `firebase-tools` devDependency. Unused files: `app/components/GlobalServerMap.tsx`, `hooks/use-mobile.ts`, `lib/utils.ts`, `lib/channels.ts`, `lib/epg.ts` (latter two are protected — remove only with owner approval) | grep | Medium |
| TECH-04 | `eslint.ignoreDuringBuilds: true`; two ESLint configs coexist (`.eslintrc.json` and `eslint.config.mjs`, with ESLint 9 and `eslint-config-next` 16 vs Next 15) | `next.config.ts:5-7` | Low |
| TECH-05 | `images.remotePatterns` allows `picsum.photos` (unused placeholder host); 404 page falls back to an Unsplash URL; AI-Studio `DISABLE_HMR` webpack hook | `next.config.ts`, `app/not-found.tsx:16-18` | Low |
| TECH-06 | `app/components/loading.tsx` uses class `animate-indeterminate`, **not defined** anywhere → progress bar is static. Bar is set to `loading=true` for any internal link whose `href !== pathname`, e.g. `/planes#pricing-section` from `/planes`, which never changes the pathname → bar can stay visible | `loading.tsx:26-34,47` | Medium |
| TECH-07 | Dutch locale in Spanish UI: `AnimatedCounter` uses `toLocaleString('nl-NL')`; blog dates `toLocaleDateString('nl-NL')`; monthly prices shown with dot decimals ("€6.25" instead of "6,25 €") via `toFixed(2)` | `AnimatedCounter.tsx:57,62`, `soporte/page.tsx:452`, `soporte/[slug]/page.tsx:221`, `PricingSection.tsx:14-26` | Medium |
| TECH-08 | `opiniones/page.tsx` redefines `CONSTANTS` locally with a **different phone number** and different `SECOND_FOCUS_KEYWORD` than `lib/seo.ts`; placeholder fallback phones (`+31…`, `+34…`) in 5 files | `app/opiniones/page.tsx:23-32` and others | High (contact/order flow) |
| TECH-09 | **Order/contact links are inconsistent** (business-critical; do not change without owner confirmation): `wa.me/<number>?text=` (canales, instalacion, garantia, FAQ, atención); `live-support.netlify.app/?text=` (PricingSection, FloatingWhatsApp); `live-support.netlify.app/<number>&text=` — **malformed (no `?`)**, so the prefilled message is likely lost (`soporte/[slug]/page.tsx:383,414,434`, `atencion-al-cliente/page.tsx:443`, `opiniones/page.tsx:500`); `http://support-tv.online/?text=` (plain HTTP) inside every blog article | grep | High — requires verification with owner |
| TECH-10 | `FloatingWhatsApp` computes an unused `phoneNumber` variable | `FloatingWhatsApp.tsx:25` | Low |
| TECH-11 | Missing referenced asset `/img/favicons/safari-pinned-tab.svg` (404 live); 16 icon `<link>` tags (excess) | `app/layout.tsx:89-118` | Low |
| TECH-12 | Duplicate SVG IDs (`f-es`, `f-mx`, …) — each page re-declares flag components; `/canales/sport` HTML has 31× `id="f-es"` (invalid HTML; clip-path may resolve to wrong element) | build HTML | Low-Medium |
| TECH-13 | `suppressHydrationWarning` on `<html>`, `<body>` and 25 other elements masks real hydration bugs | grep (27 uses) | Low |
| TECH-14 | AI-Studio leftovers: `metadata.json`, README, package name `ai-studio-applet`, `.env.example` describing `GEMINI_API_KEY` (no secret is committed; `.env*` is git-ignored) | root files | Low |
| TECH-15 | Error handling: no `app/error.tsx` / `global-error.tsx`; `not-found.tsx` is a client component and inherits homepage metadata (title + canonical); it links to `/pricing` (404) twice | `app/not-found.tsx` | Medium |
| TECH-16 | Blog `generateMetadata` fallback title is Dutch ("Artikel Niet Gevonden") | `soporte/[slug]/page.tsx:34` | Low |
| TECH-17 | Hydration: `Footer` renders `new Date().getFullYear()` at build time (static) — harmless until the year changes without a rebuild | `Footer.tsx:264` | Low |

Backend: there is no backend code, API route, auth or payment logic in this repository. Nothing in this area must be changed.

---

## 10. Responsive and UI Issues

| ID | Issue | Device | Evidence | Priority |
|---|---|---|---|---|
| UI-01 | Homepage H1 renders **"Mejor IPTV Españala Mejor Experiencia 4K"** on mobile/tablet: the only separator between the two spans is `<br className="hidden md:block">`, with no whitespace | Mobile/tablet | `app/page.tsx:121-125`; build HTML text "Españala" | High |
| UI-02 | Spelling: "entrenamiento premium sin limites" → should read "entretenimiento … sin límites" (authorized text change) | All | `app/page.tsx:188` | Medium |
| UI-03 | MovieSlider: container is `aria-hidden="true"` but contains focusable `<button>`s (tabIndex 0) → keyboard focus lands on hidden elements (WCAG 4.1.2); section `aria-label="Media overzicht"` is Dutch | All | `MovieSlider.tsx:61,77-81,…` | Medium |
| UI-04 | 10 anchors with no accessible text on the homepage, incl. 3 footer social links with `href="#"` (scroll to top, no destination) | All | `Footer.tsx:137,145,153` | Medium |
| UI-05 | No `prefers-reduced-motion` support for framer-motion animations, marquees, `animate-ping`, `animate-pulse` | All | components | Medium |
| UI-06 | Very small text (`text-[9px]`, `[10px]`, `[11px]`) on badges/prices and low-contrast `text-white/50–/60` on dark backgrounds — contrast/legibility to be measured | Mobile | many files | Medium (UNVERIFIED contrast ratios) |
| UI-07 | Header is transparent until scroll; content readability under it on light sections must be checked | All | `Header.tsx:118-123` | Low (UNVERIFIED) |
| UI-08 | WhatsApp bubble reappears every ~10 s indefinitely; floating button may cover content/CTAs at the bottom-right on small screens | Mobile | `FloatingWhatsApp.tsx` | Low |
| UI-09 | Pricing: "¡Ahorra un 65% hoy!" claim has no stated reference price; after the approved price change it must be recalculated or removed (consumer-protection risk) | All | `PricingSection.tsx:169` | Medium |
| UI-10 | Mobile menu dialog has `role="dialog" aria-modal="true"` but no focus trap / focus return | Mobile | `Header.tsx:193-200` | Low |
| UI-11 | FAQ accordions: answers removed from DOM when closed (`/preguntas-frecuentes`, `/planes`) — SEO + find-in-page issue; homepage `FAQ.tsx` correctly keeps them in DOM | All | see §6.3 | High |
| UI-12 | Blog article styling depends on `prose` (inactive, TECH-02) and `[&>h2]` selectors that don't match the wrapped `<div>` structure of the content → article typography relies on inline classes only | All | `soporte/[slug]/page.tsx:260-277` | Medium |
| UI-13 | Blog UI chrome in Dutch: "Terug Naar Alle Artikelen", "min leestijd", "Gerelateerde Artikelen", "Kies Uw IPTV Abonnement", "6 Maanden VIP", "Aanvragen", "Relevante Onderwerpen"; `/soporte` hub H1 "Handleidingen & Tips", CTA "Bekijk Pakketten"; `GlobalServerMap` (unused) | All | `soporte/page.tsx`, `soporte/[slug]/page.tsx` | **Critical** (see BLOG-01) |

Design identity (colours `#CA1421`, `#FFC400`, `#111113`, Poppins/Montserrat, rounded cards) must be preserved in all fixes.

---

## 11. Complete Technical SEO Audit

### 11.1 Titles and descriptions (from build HTML + code)

| Page | `<title>` | Issue |
|---|---|---|
| `/` | Mejor IPTV España - Suscripción 4K sin Cortes y Prueba 24h | OK (59 chars) |
| `/atencion-al-cliente` | *same as homepage* | **Duplicate title + description + canonical** |
| 404 | *same as homepage* | Should have its own title (and no homepage canonical) |
| `/planes` | Suscripción IPTV España - Fútbol, Cine y Series sin Cortes | OK |
| `/instalacion` | Cómo Instalar IPTV en España - Guía Paso a Paso | OK |
| `/opiniones` | Opiniones IPTV España - Reseñas y Experiencias Reales | OK; "Reales" must be true |
| `/preguntas-frecuentes` | Preguntas Frecuentes IPTV España - Respuestas y Ayuda | OK |
| `/sobre-nosotros` | Sobre Nosotros - Proveedor Líder de IPTV en España | "Líder" is an unsupported claim |
| `/soporte` | Blog de IPTV en España - Guías, Tutoriales y Consejos 2026 | Title Spanish but description Dutch |
| `/politica-*`, `/terminos-…` | e.g. "Términos y Condiciones \| Mejor IPTV España - Políticas del Servicio \| Mejor IPTV - Mejor IPTV España 4K" | **Double suffix** — `generateSEOMetadata` appends " \| Mejor IPTV - Mejor IPTV España 4K" to a name that already contains the brand (`lib/seo.ts:78`) |
| `/canales/[slug]` | "{name} en IPTV \| +{n} Canales \| Mejor IPTV" | Acceptable; description is a one-line template identical across 6 pages; `pageTitle`/`metaDescription` fields in data unused |
| `/soporte/[slug]` | Cut to 57 chars + "..." (`soporte/[slug]/page.tsx:40`) | Titles end with "..." — Google may rewrite; poor CTR. All 12 source titles are 64–96 chars |

`keywords` meta is set everywhere — Google ignores it; harmless but noise (Low).

### 11.2 Heading structure

Every page has exactly one H1 (good). Problems: heading inflation from card titles and footer H3s on every page; keyword-stuffed H2s on the homepage (6 of 10 H2s contain "Mejor IPTV España"); H4 used out of order (pricing trial card, blog cards, `/soporte` CTA banner); blog article bodies use H4 inside cards. Fix by changing tags only, preserving classes (no visual change).

### 11.3 Keyword stuffing (content-quality signal)

Count of `{FOCUS_KEYWORD|SECOND_FOCUS_KEYWORD|THIRD_FOCUS_KEYWORD}` interpolations per source file: `preguntas-frecuentes` 124 · `/` 86 · `terminos` 69 · `privacidad` 58 · `garantia` 48 · `instalacion` 43 · `dmca` 39 · `planes` 37 · `atencion` 27 · `opiniones` 26. Also: hero image `alt` = "Mejor IPTV España"; CTA anchor "Mejor IPTV España - Ver Planes"; badge "Mejor IPTV España - Configuración en Minutos"; OG image `alt` = focus keyword. This matches Google's definition of keyword stuffing. **Remediation requires authorized text changes** (Phase 3), done page by page, keeping meaning and design.

### 11.4 Images / ALT

All images have `alt` (Seobility OK). Issues: keyword-stuffed alts (hero, logo "Mejor IPTV Provider España Logo"); decorative hero background should be `alt=""`; partner logos correctly `alt=""`; MovieSlider alts are generic ("Película en 4K Estreno 1 - …") — slider images are **protected media assets: not inspected**; recommend `alt=""` + `aria-hidden` since they are decorative. Blog posts 8–12: 20 images missing (404).

### 11.5 Internal linking

* `/planes` linked 42×, homepage 14× — fine.  
* `/canales/*` linked only from the sitewide footer (and between channel pages); the homepage "Canales por Categoría" grid (8 H3 cards) links nowhere → add links to the 6 existing category pages.  
* Blog posts link to each other and `/planes`/`/opiniones` (good); `/soporte/iptv-4k-espana-sin-cortes-guia` has only 1 inbound content link.  
* Related posts are always "first 3 except current" (`soporte/[slug]/page.tsx:111`) — not topical.  
* Broken: `/pakketten`, `/pricing` ×2, `/contact`; `href="#"` ×3 (footer, every page).

### 11.6 Language configuration

`<html lang="es">` ✔. Root `hreflang es-ES` + `x-default` ✔ (optional on a single-language site). ✖ `/soporte` and all 12 articles: `hreflang nl-NL`/`nl-BE` pointing to Spanish pages, `og:locale nl_NL`, schema `inLanguage nl-NL`, Dutch description/keywords/UI. Google uses visible content for language, but contradictory hreflang annotations and mixed-language templates harm quality and are a likely contributor to non-indexing.

### 11.7 Open Graph / Twitter

Root OG uses `structer.webp` (5824×3264, declared 1200×630). Child pages that set `openGraph` without `images` (legal pages via `generateSEOMetadata`) lose the image; `/canales/*` and `/atencion-al-cliente` set no `openGraph` → **inherit homepage og:title/og:url**. Twitter `creator/site: "@Mejor IPTV"` (contains a space — invalid handle) on `/soporte` and articles.

### 11.8 Breadcrumbs

BreadcrumbList schema exists on `/planes`, `/opiniones`, `/preguntas-frecuentes`, `/instalacion`, `/sobre-nosotros`, `/soporte`, articles (article breadcrumb names are Dutch/English: "Home", "Kennisbank"). No visible breadcrumbs anywhere; channel pages have none. Google requires breadcrumb markup to reflect a real hierarchy; visible breadcrumbs recommended.

### 11.9 Duplicate content risks

`www` vs apex; `/atencion-al-cliente` vs `/`; overlapping blog topics ("mejor iptv españa comparativa", "mejor suscripción iptv españa calidad", "como elegir el mejor servicio…", "suscripción de alta calidad verificar", "iptv al mejor precio") all targeting the homepage's "mejor IPTV / suscripción" intent → keyword cannibalisation; 6 channel pages share one description template.

### 11.10 Claims consistency (trust)

VOD catalogue "60.000" (home hero, article sidebar) vs "+50.000" (pricing, `lib/seo.ts` USPS); reviews "1.280+" vs "12450" vs "+10.000"; "99.9% Uptime", "Líder", "el más estable", "Más Vendido España" — unverifiable. Organization `contactOption: "TollFree"` with a UK mobile number. These need owner confirmation (authorized content review).

---

## 12. Structured Data and Schema Analysis

### 12.1 What is emitted on each URL (from build HTML)

| URL | JSON-LD blocks |
|---|---|
| **Every URL** (root layout) | `Organization`, `WebSite` (+ `SearchAction`), **`Product` (+ `AggregateRating` 4.9/1280, 5 Offers 25/35/49/110/150 €)**, **`FAQPage`** (4 Q&A), **`WebPage` (homepage name/URL)** |
| `/planes` | + `Product` (3 Offers 25/35/49 €, `InStock`, valid until 2027) + `FAQPage` + `BreadcrumbList` |
| `/opiniones` | + `Product` (`AggregateRating` reviewCount 1280, 2 `Review`) + `BreadcrumbList` + `WebPage` |
| `/instalacion` | + `HowTo` + `FAQPage` + `BreadcrumbList` + `Organization` + `WebPage` |
| `/preguntas-frecuentes` | + `FAQPage` + `BreadcrumbList` |
| `/sobre-nosotros` | + `AboutPage` with `Organization` `AggregateRating` reviewCount **12450** + `BreadcrumbList` |
| `/soporte` | + `WebPage` + `Blog` (`BlogPosting` list, `inLanguage nl-NL`) + `BreadcrumbList` |
| `/soporte/[slug]` | + `TechArticle` (`inLanguage nl-NL`, author `Person` "Soporte Técnico", same date for published/modified) + `BreadcrumbList` ("Home", "Kennisbank") |
| `/canales/[slug]` | root blocks only |
| 404 | root blocks only |

### 12.2 Validity and guideline assessment

| ID | Problem | Google rule | Severity |
|---|---|---|---|
| SD-01 | `Product`+`AggregateRating`+Offers emitted on **every page**, including pages with no product, no visible rating and no prices (legal, blog, 404) | Structured data must describe the main content of the page and be visible to users; ratings must relate to the item on the page | **Critical** |
| SD-02 | Ratings are self-declared, with **3 conflicting counts** (1 280 / 12 450 / "+10.000" visible) and no verifiable source; `Organization` rating on `/sobre-nosotros` is a self-serving review | Self-serving reviews on LocalBusiness/Organization are not eligible; fabricated/misleading reviews violate guidelines and can trigger a manual action | **Critical** (special handling: authenticity must be confirmed by owner) |
| SD-03 | Offer prices in schema (25/35/49/110/150 € and 25/35/49 €) **contradict visible prices** (29/45/75 …) and the approved prices | Prices in markup must match the page | **Critical** |
| SD-04 | Two `Product` and two/three `FAQPage` objects on the same URL (`/planes`, `/instalacion`, `/preguntas-frecuentes`, `/opiniones`) | Duplicate FAQPage on one page is reported as an error in Search Console | High |
| SD-05 | `FAQPage` rich results: limited to authoritative gov/health sites since 2023, and the feature is reported as **deprecated in Google Search from May 2026**; `HowTo` rich results removed in 2023 | Markup gives no rich result; keep at most one truthful FAQPage where Q&A is visible, or remove | Medium |
| SD-06 | `WebSite.potentialAction` `SearchAction` → `/search?q=` returns **404** (no site search) | Must point to a working search | High |
| SD-07 | Root `WebPage` (homepage name/URL) output on every page | Wrong entity on non-home pages | High |
| SD-08 | Articles: `inLanguage nl-NL`; `TechArticle` for commercial/comparison posts; author is a department; `datePublished = dateModified` for all; image URLs of posts 8–12 are 404 | Article guidelines (author, dates, valid images) | High |
| SD-09 | `Organization.logo` = 5824×3264 photo (`structer.webp`), not a logo; `contactOption: TollFree` with a mobile number; no `sameAs` (social links are `#`) | Logo guidelines: representative logo image | Medium |
| SD-10 | `availability` mixes `OnlineOnly` and `InStock`; `priceValidUntil` 2028 vs 2027 | Consistency | Low |

### 12.3 Recommended target schema (Phase 3)

Only what the real content supports — **no invented ratings, reviews, prices or business details**:

* **Sitewide (root):** `Organization` (name, url, real square logo `logo.png` 500×500, contactPoint only if accurate, `sameAs` only for real profiles) + `WebSite` (**without** `SearchAction`). Use `@id` references.  
* **Homepage:** `WebPage` for `/` only.  
* **`/planes`:** one `Product` (or `Service`) with `Offer`s generated **from the central price config** (approved prices, EUR), visible on the same page. **No `AggregateRating`** unless genuine, verifiable reviews are displayed on that page and the owner confirms their source.  
* **`/opiniones`:** `Review`/`AggregateRating` **only if** reviews are genuine customer reviews with verifiable provenance; otherwise remove rating markup (special handling — owner decision).  
* **Articles:** `BlogPosting` (or `Article`) with `inLanguage: "es-ES"`, real `datePublished`/`dateModified`, author (Person with a real profile page, or Organization), existing image URLs.  
* **BreadcrumbList:** Spanish names ("Inicio", "Guías", …) on all non-home pages incl. channel pages, matching visible breadcrumbs.  
* **Remove:** root `Product`, root `FAQPage`, root `WebPage`, `HowTo`, duplicate `FAQPage`/`Organization`/`WebPage` blocks.

---

## 13. Blog Architecture and SEO Analysis

| Aspect | Current state | Assessment |
|---|---|---|
| Route | `/soporte` (hub) and `/soporte/[slug]` — blog lives under "soporte" (support) | Acceptable; changing URLs is **not** recommended (would lose the little equity there is) |
| Data | `lib/blog.ts`: 12 posts as TS objects with full HTML strings (~252 KB); 5 posts uncommitted | Works; but imported by client homepage (PERF-01) |
| Rendering | SSG via `generateStaticParams`; server component; HTML via `dangerouslySetInnerHTML` | Good for crawlability |
| Metadata | `generateMetadata` per post; title truncated at 57 chars + "..."; description OK (137–165 chars); canonical correct | Fix truncation (write proper ≤60-char SEO titles as a separate field) |
| Language | **Dutch template** (UI, hreflang, OG locale, schema language, dates, WhatsApp messages "Hallo, ik wil graag…") | **Critical** (BLOG-01) |
| Images | Cover via Next/Image (`priority`, `fill`) — good; inline images raw `<img>` without dimensions; posts 8–12: **all 20 images missing** in repo and live (404) | High |
| ALT | Present on inline images | OK |
| Structure | All posts identical: 5 H2 / 3 H3 / 3 H4 / 4 images / same CTA to `support-tv.online` (HTTP) | Template footprint → content-quality risk (scaled-content pattern). Authorized editorial review needed |
| Dates | All 12 posts dated 2026-09-06 (5 were actually published ~Oct 14) | Inaccurate dates; fix with real dates |
| Author / E-E-A-T | "Soporte Técnico"; Dutch author box claiming "IPTV & Streaming Expert" | Add real author or organisation authorship; Spanish |
| Related posts | First 3 posts excluding current (not topical) | Use shared keywords/category |
| Pagination | None (12 posts) | Not needed yet |
| Sitemap | All 12 included (live); lastmod = build time (live) | Use real `updatedAt` |
| Breadcrumbs | Schema only ("Home › Kennisbank › …") | Add visible Spanish breadcrumbs + matching schema |
| Article schema | `TechArticle`, `nl-NL` | `BlogPosting`, `es-ES` |
| Sidebar | Hard-coded Dutch offers "6 Maanden VIP €45,00", "12 Maanden VIP €75,00" | Must use central price config (Spanish) |
| Mobile | Hero `min-h-[50vh]`; sidebar stacks below content | OK; prose styling inactive (TECH-02) |
| Performance | Article pages ~372 KB JS total (small route chunk) | OK; inline images need dimensions/lazy |

---

## 14. Pricing Configuration Inventory

**Approved official prices (EUR) — to be implemented in Phase 1/3, NOT changed in this audit:**

| Subscription | 1 device | 2 devices | 3 devices |
|---|---:|---:|---:|
| 3 months | €29 | €35 | €45 |
| 6 months | €39 | €45 | €59 |
| 12 months | €59 | €75 | €99 |

**Current price locations (none fully matches the approved table):**

| # | Location | What it contains today | Displayed where | Type |
|---|---|---|---|---|
| P-1 | `app/components/PricingSection.tsx:12-28` (`pricing` object) | 1 dev: 29/45/75 · 2 dev: 45/75/115 · 3 dev: 65/99/175; monthly = `total/months` via `toFixed(2)` | Homepage (`/`, client-only), `/planes` (SSR) | **Primary UI source + order message** |
| P-2 | `PricingSection.tsx:32-40` `handleWhatsAppRedirect` | Builds message "… {months} meses para {devices} dispositivo(s) por €{price}" → `live-support.netlify.app/?text=` | Buy buttons | **Order-flow dependency** (price inside WhatsApp text) |
| P-3 | `PricingSection.tsx:169` | "¡Ahorra un 65% hoy!" | 12-month card | Discount claim — recalc/remove |
| P-4 | `app/layout.tsx:204-249` (root `ProductSchema`) | 25 / 35 / 49 (1 dev) · 110 (2 dev 12 m) · 150 (3 dev 12 m) | JSON-LD on **every URL** | Structured data |
| P-5 | `app/planes/layout.tsx:88-118` (`PricingPageSchema`) | 25 / 35 / 49 (1 dev) | JSON-LD on `/planes` | Structured data |
| P-6 | `app/soporte/[slug]/page.tsx:409-430` | "6 Maanden VIP €45,00", "12 Maanden VIP €75,00" (Dutch) | Sidebar of every article | Hard-coded UI |
| P-7 | `app/page.tsx:685,720` | "Desde 4,08 € / mes" (= 49 / 12, based on old schema price) | Homepage comparison table (×2: desktop + mobile variant) | Derived price claim |
| P-8 | `app/page.tsx:685,720,726` | Competitor/cable cost ranges ("60 € - 120 €", "15-30 €") | Comparison table | Not our prices — verify claims, do not change automatically |
| P-9 | `lib/blog.ts` (several posts, e.g. lines ~361-478, 549, 1661) | Generic market price examples (3 €, 7 €, "~55 € al año", "110€ - 150€") inside article prose | Articles | Editorial text — review for consistency with approved prices (authorized content change) |
| P-10 | `lib/seo.ts` / meta descriptions | No numeric prices | — | — |

**After update, derived values must be recalculated:** "Desde X € / mes" → lowest monthly price = 59 / 12 = **4,92 €** (1 device, 12 months); per-card monthly equivalents; "Ahorra un 65 %" claim.

**Recommended centralisation (Phase 1):**
1. Create `lib/pricing.ts` exporting a typed, frozen table `{devices: 1|2|3, months: 3|6|12, priceEUR}` with the approved values plus helpers `getPrice()`, `monthlyEquivalent()` (Spanish formatting via `Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'})`) and `lowestMonthly()`.
2. Consume it in P-1, P-2 (message text keeps its exact current format), P-4/P-5 (Offers generated from the table, **only on `/planes`**), P-6, P-7.
3. Do **not** change the WhatsApp destination, message wording or button behaviour beyond the price value.
4. Unit-check: every price rendered on `/` and `/planes` (SSR HTML) equals the table; JSON-LD Offers equal the table.

---

## 15. Security and Configuration Observations

| ID | Observation | Priority |
|---|---|---|
| SEC-01 | No secrets in the repository. `.env*` git-ignored; `.env.example` contains only variable names/comments | Info (good) |
| SEC-02 | HSTS (2 years) and HTTPS enforced by Vercel | Info (good) |
| SEC-03 | No security headers set in code (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`) — not visible in the inspected headers | Medium |
| SEC-04 | Order link inside every blog article uses **plain `http://`** (`support-tv.online`) | Medium |
| SEC-05 | Three external order/contact destinations (`wa.me`, `live-support.netlify.app`, `support-tv.online`) — third-party hosted relays outside the project's control; owner must confirm they are legitimate and owned | High (verification) |
| SEC-06 | `dangerouslySetInnerHTML` for article HTML — content is static/trusted today; becomes an XSS risk only if content ever comes from user input or a CMS | Low |
| SEC-07 | Two different support phone numbers in code (`lib/seo.ts` vs `app/opiniones/page.tsx`) — numbers intentionally not reproduced here | High (business) |
| SEC-08 | `images.remotePatterns` includes an unused external host | Low |
| SEC-09 | Deployment from an uncommitted working copy (no audit trail / rollback point) | High |
| SEC-10 | Legal risk (not code): category metadata and some article titles reference third-party broadcaster/streaming/competition brand names; IPTV legality questions can lead to legal removals in Search. Flagged for owner/legal review — **not** analysed further (protected content) | Special handling |

---

## 16. Confirmed Problems and Root Causes

Format: **ID · Category · Priority** — Description · Evidence · Root cause · Affected URLs · Affected files · Recommended solution · Expected result · Risk of fixing · Dependencies · Verification · Safe without touching protected content?

### Critical

**IDX-01 · Indexing · Critical**
* Description: Indexed pages fell from 21 to 3; 22 pages "crawled – not indexed".
* Evidence: Coverage chart; drilldown (22 URLs); impressions 121/day → 6/day.
* Root cause: Combination of SD-01/02/03, CONT-01, BLOG-01, CAN-01, CONT-03 (§6.2). Manual action not ruled out.
* Affected URLs: 22 + 4 listed in §6.3.  Files: see related IDs.
* Solution: Execute P1/P3 fixes; then check Manual Actions; then URL Inspection → "Request indexing" for priority URLs; validate fix in Coverage report.
* Expected: Gradual re-indexing over weeks (not guaranteed).  Risk: Low.  Dependencies: all related IDs.  Verification: GSC Coverage, URL Inspection "Indexed".  Safe: Yes.

**SD-01 · Structured data · Critical** — Site-wide `Product`+`AggregateRating`+Offers on every URL. Evidence: `app/layout.tsx:182-254`, build HTML of all 27 pages. Root cause: product schema placed in root layout. URLs: all. Solution: remove from root; single truthful Offer schema on `/planes` from `lib/pricing.ts`. Expected: no misleading markup; Rich Results Test clean. Risk: loss of star snippets (they were not compliant). Dependencies: PRICE-01, SD-02. Verify: Rich Results Test + Schema validator per URL type. Safe: Yes.

**SD-02 · Structured data/Trust · Critical** — Unverifiable, conflicting rating counts (1 280 / 12 450 / "+10.000"). Evidence: `app/layout.tsx:198-203`, `app/opiniones/layout.tsx:84-90`, `app/sobre-nosotros/layout.tsx:95-98`, `app/opiniones/page.tsx:281,292`, `app/sobre-nosotros/page.tsx:218`. Root cause: invented/static marketing numbers. Solution: owner confirms a real, verifiable source; otherwise remove rating markup and align visible numbers. Risk: Medium (business decision). Verify: grep shows a single source of truth. Safe: Yes — **special handling (authenticity)**.

**SD-03 · Structured data/Pricing · Critical** — Schema prices contradict visible and approved prices. Evidence: §14 P-4/P-5 vs P-1. Solution: generate from central config. Verify: SSR prices = JSON-LD prices = approved table. Safe: Yes.

**BLOG-01 · Language/i18n · Critical** — Blog hub + 12 articles use a Dutch template, `hreflang nl-NL/nl-BE`, `og:locale nl_NL`, `inLanguage nl-NL`, Dutch dates/UI/WhatsApp text, Dutch meta description on `/soporte`. Evidence: §9/§10/§13 lines. Root cause: template copied from a Dutch site. URLs: `/soporte`, `/soporte/*`. Files: `app/soporte/page.tsx`, `app/soporte/[slug]/page.tsx`. Solution: translate template strings to Spanish (same design), set `es-ES`/`es_ES`, remove `nl` hreflang, Spanish date format. Expected: consistent language signals. Risk: Low. Verify: view-source of each article; no `nl` strings (grep). Safe: Yes.

**CONT-01 · Content quality · Critical** — Keyword stuffing (86–124 interpolations per page; stuffed headings, anchors, alts, `<strong>`). Evidence: §11.3. Root cause: "keyword distribution" copywriting approach (`app/page.tsx:1` comment). Solution: authorized, page-by-page rewrite of repeated keyword insertions into natural Spanish, keep design; reduce `<strong>`. Expected: compliance with spam policies; better Seobility Page Quality. Risk: Medium (could affect rankings short-term; current rankings are already minimal). Dependencies: owner approval of text. Verify: keyword-interpolation count per page < ~5; Seobility re-test. Safe: Yes (not protected content).

**PRICE-01 · Pricing · Critical** — Five inconsistent price sources; none equals the approved table. Evidence/Files: §14. Solution: §14 centralisation. Risk: Medium (order flow). Verify: manual click-through of all 9 combinations (UI price, monthly price, WhatsApp message text). Safe: Yes.

**RED-01 · Server/Canonicalisation · Critical (Seobility Server 0 %)** — `https://www.mejoriptv.org/` returns 200; `http://www` → `https://www` (200). Evidence: live headers. Root cause: Vercel domain config. Solution: in Vercel → Project → Domains set `www.mejoriptv.org` to **Redirect to `mejoriptv.org` (308)**; alternatively host-based `redirects()` in `next.config.ts`. Expected: single canonical host; Seobility Server ↑. Risk: Low. Verify: `curl -I` both www URLs → 308 to apex in one hop. Safe: Yes.

**CAN-01 · Canonical · Critical** — `/atencion-al-cliente` and 404 page inherit homepage title, description, canonical, OG. Evidence: build HTML. Root cause: client page without `layout.tsx`; root layout defines canonical. Solution: add `app/atencion-al-cliente/layout.tsx` with own metadata; move `alternates.canonical` out of root layout (or keep and ensure every route overrides); give `not-found` its own title and no canonical. Verify: view-source canonical per URL. Safe: Yes.

### High

| ID | Cat. | Description / evidence | Root cause | Files | Solution | Verification | Safe |
|---|---|---|---|---|---|---|---|
| LINK-01 | Links | Broken internal links `/pakketten`, `/pricing` ×2, `/contact`; `href="#"` ×3 on every page | Template remnants | `opiniones/page.tsx:493`, `not-found.tsx:58,93`, `politica-de-garantia/page.tsx:339`, `Footer.tsx:137-153` | Point to `/planes`, `/atencion-al-cliente`; social links → real URLs or remove the anchors (owner decision); optional 301 `/pakketten→/planes` | Crawl (Screaming Frog/Seobility) 0 internal 4xx | Yes |
| IMG-01 | Blog | 20 images for posts 8–12 missing (404 live) | Assets never added | `lib/blog.ts`, `public/img/blog/article-8..12/` | Supply images (owner) or point to existing ones | All image URLs 200 | Yes |
| SM-01 | Sitemap | Duplicate URL; missing `/canales/films-series`, `/sobre-nosotros`, `/atencion-al-cliente`, legal pages; meaningless `lastmod` | Hand-written list | `app/sitemap.ts` | Generate from `getAllCategorySlugs()` + static list; real `lastModified` per page/post | Live sitemap diff | Yes |
| TECH-01 | Deploy | Production ≠ Git HEAD; uncommitted posts | Deploying from working copy | repo | Commit current state, deploy from Git (Vercel Git integration) | `git status` clean; Vercel deployment SHA = HEAD | Yes |
| PERF-01 | Perf | Blog HTML in homepage JS bundle | Client homepage imports `lib/blog.ts` | `app/page.tsx` | Server component homepage; pass slim data | Bundle analyzer: homepage chunk without article HTML | Yes |
| PERF-02 | Perf/SEO | Hero + 27 blocks SSR at `opacity:0` | `FadeIn` initial state | `AnimatedSection.tsx`, pages | Visible-by-default SSR; animate after mount | Lighthouse LCP; view-source no `opacity:0` on hero | Yes |
| PERF-03 | Perf/SEO | Pricing not in homepage SSR; placeholder CLS | `isMounted` gating | `app/page.tsx:157,278,296` | SSR `PricingSection`; real-height placeholders for sliders | SSR HTML contains prices; CLS measured | Yes |
| CONT-02 | SEO | FAQ answers absent from SSR DOM (`/preguntas-frecuentes`, `/planes`) | `{isOpen && …}` | `preguntas-frecuentes/page.tsx:416`, `planes/page.tsx:126` | Always render answer, collapse via CSS (`hidden`/max-height) + `aria-expanded` | view-source contains all answers | Yes |
| SD-04 | Schema | Duplicate FAQPage/Product/Organization/WebPage per URL | Layered layouts each add schema | layouts | One block per type per URL | Rich Results Test, no duplicate errors | Yes |
| SD-06/07 | Schema | SearchAction → 404; homepage WebPage on all URLs | Root layout | `app/layout.tsx:158-180,304-326` | Remove SearchAction; WebPage per page | Validator | Yes |
| SD-08 | Schema | Article schema wrong language/type/dates/images | Dutch template | `soporte/[slug]/page.tsx:113-140` | `BlogPosting`, `es-ES`, real dates, valid images | Rich Results Test | Yes |
| META-01 | Metadata | Channel pages: no OG (inherit homepage og:url/title), templated description, data fields `pageTitle`/`metaDescription` unused | `generateMetadata` minimal | `app/canales/[slug]/page.tsx:303-317` | Add OG/Twitter with self URL; use data-model fields **after** authorized review of their text (they contain third-party brand names) | view-source per category | Yes — **special handling for text** |
| META-02 | Metadata | Legal titles double brand (~87–104 chars); blog titles truncated with "..." | `generateSEOMetadata` suffix; substring | `lib/seo.ts:78`, `soporte/[slug]/page.tsx:40` | Pass clean names / use title template once; add `seoTitle` field per post | Titles ≤ 60 chars, no "..." | Yes |
| TECH-08/09 | Order flow | Inconsistent phone numbers & WhatsApp link formats; malformed `…/<number>&text=`; HTTP link | Copy-pasted constants | see §9 | Owner confirms the single official destination & number; centralise in `lib/seo.ts` `CONTACT`; fix URL format **only after confirmation** | Click-test every CTA | Yes — requires owner confirmation |
| UI-01 | UI | H1 "Españala" on mobile | missing whitespace | `app/page.tsx:121-125` | Add `{' '}` before `<br>` | Mobile render | Yes |
| UI-11 | UI/SEO | = CONT-02 | | | | | |
| CONT-03 | Trust | Conflicting catalogue/review/uptime claims | Static marketing numbers | see §11.10 | Owner-approved single values in `lib/seo.ts` | grep | Yes |
| GSC-01 | Coverage | No validation started for any issue | — | GSC | After fixes: "Validate fix" per issue | GSC | Yes |

### Medium

| ID | Description | Files | Solution |
|---|---|---|---|
| SEO-01 | 42 headings, duplicate H3, footer/card headings | `app/page.tsx`, `Footer.tsx`, `PricingSection.tsx` | Tag changes only |
| SEO-02 | Strong-tag inflation (39 home; 20–29 legal) | pages | `<span>` with same classes |
| SEO-03 | Long anchors (whole-card links) | `app/page.tsx` ~915, `soporte/[slug]/page.tsx:340-362`, `soporte/page.tsx` | Title-only link + CSS stretched link |
| SEO-04 | Weak internal links to `/canales/*` | `app/page.tsx` categories grid | Link existing cards to category pages |
| SEO-05 | Blog cannibalisation (5 posts on "mejor/suscripción" intent) | `lib/blog.ts` | Editorial consolidation (authorized) |
| SEO-06 | OG image 5824×3264 declared 1200×630; Organization logo not a logo; Twitter handle invalid | `app/layout.tsx`, `soporte/*` | 1200×630 OG asset; `logo.png`; remove invalid handle |
| SEO-07 | Templated blog structure, identical dates, generic author | `lib/blog.ts`, article template | Real dates/authors; editorial variety (authorized) |
| SEO-08 | `nl-NL` number/date locale; dot decimals in prices | §9 TECH-07 | `es-ES` Intl formatting |
| SD-05 | Deprecated HowTo; FAQPage no longer yields rich results | layouts | Remove HowTo; keep ≤1 FAQPage where visible |
| SD-09 | Organization details inaccurate (`TollFree`, logo) | `app/layout.tsx:131-156` | Accurate data only |
| TECH-02 | Typography plugin inactive | `app/globals.css` | `@plugin "@tailwindcss/typography";` — **visual change on articles; preview first** |
| TECH-03 | Unused deps/files | `package.json` | Remove after build verification |
| TECH-06 | Loader bar class missing / can stick | `loading.tsx` | Define keyframe; reset on hash/query |
| TECH-12 | Duplicate SVG IDs | flag components in 5 files | Shared `Flags` component with `useId()` |
| TECH-15 | No `error.tsx`; client 404 with homepage metadata | `app/` | Add `error.tsx`; server `not-found` with own metadata |
| PERF-04 | Infinite marquees, no reduced motion | sliders | Pause off-screen; `MotionConfig reducedMotion="user"` |
| PERF-05 | 25 font files, useless preconnects | `app/layout.tsx` | Trim weights; remove preconnects |
| PERF-07 | Inline article images without dimensions | `lib/blog.ts` | Add width/height/lazy (template-level transform preferred) |
| UI-03/04/05/06 | A11y issues (aria-hidden focusables, empty links, motion, contrast) | components | See Phase 2 |
| UI-09 | "Ahorra un 65 %" claim | `PricingSection.tsx:169` | Recalculate or remove (owner) |
| SEC-03/04 | Missing security headers; HTTP link | `next.config.ts`, `lib/blog.ts` | `headers()` (test CSP carefully with GA); HTTPS |

### Low

TECH-04 (ESLint config), TECH-05 (picsum/unsplash), TECH-10 (unused var), TECH-11 (missing safari icon, 16 icon links), TECH-13 (`suppressHydrationWarning` overuse), TECH-14 (AI-Studio leftovers), TECH-16 (Dutch fallback title), TECH-17 (static year), PERF-09/10/11 (scroll listener, bubble timer, duplicate drawer DOM), UI-07/08/10 (header transparency, bubble, focus trap), META-03 (`keywords` meta noise), SEC-06/08.

---

## 17. Potential Problems Requiring Further Verification

| ID | Question | How to verify |
|---|---|---|
| V-01 | Is there a **manual action** (structured data, pure spam, keyword stuffing) or security issue? | GSC → Security & Manual Actions (not supplied) |
| V-02 | Which 3 URLs are currently indexed? | GSC → Pages → "Indexed" list / URL Inspection |
| V-03 | Legal removal notices affecting the domain | GSC messages; Lumen database search |
| V-04 | Real Core Web Vitals (LCP/INP/CLS) mobile & desktop | PageSpeed Insights / CrUX / Search Console CWV report (not supplied) |
| V-05 | CLS caused by `isMounted` placeholders | Lighthouse + Performance panel layout-shift regions |
| V-06 | Whether the `live-support.netlify.app/<number>&text=` links actually work | Manual click test on mobile/desktop (owner) |
| V-07 | Which order destination/phone number is official | Owner confirmation |
| V-08 | Authenticity and source of the 4.9 rating and review counts | Owner confirmation |
| V-09 | Montserrat/Poppins weights actually used | grep + coverage in DevTools |
| V-10 | Colour-contrast ratios of `text-white/50–60` and tiny badges | axe / Lighthouse accessibility |
| V-11 | Desktop vs mobile position gap by page/query | GSC device filter per page/query |
| V-12 | Seobility full-site crawl (only homepage supplied) | Run Seobility project crawl |

---

## 18. Recommended Fixes (prioritised summary)

1. **Check Manual Actions** (V-01) — determines urgency of SD fixes and whether a reconsideration request is needed.  
2. **Commit and deploy from Git** (TECH-01) — prerequisite for any controlled change.  
3. **Structured data clean-up** (SD-01…SD-08) + **central pricing** with approved prices (PRICE-01).  
4. **www → apex redirect** in Vercel (RED-01).  
5. **Spanish blog template + correct hreflang/locale** (BLOG-01).  
6. **Canonical/metadata fixes** (CAN-01, META-01, META-02).  
7. **Broken links & missing images** (LINK-01, IMG-01); **sitemap** (SM-01).  
8. **Render content server-side** (PERF-02, PERF-03, CONT-02) and slim homepage bundle (PERF-01).  
9. **De-stuff keywords, headings, `<strong>`, anchors** (CONT-01, SEO-01…03) — authorized text changes.  
10. **A11y/UI** (Phase 2).  
11. **Request indexing** for priority URLs and **validate fixes** in GSC.  
12. **External**: a separate, guideline-compliant link-earning plan (no paid/PBN links).

---

## 19. Risk Assessment

| Change | Risk | Mitigation |
|---|---|---|
| Removing AggregateRating/Product from non-product pages | Loss of star snippets (already gone in last 7 days) | Necessary for compliance; keep truthful Offer schema on `/planes` |
| Price update | Wrong price in UI or WhatsApp message → lost/incorrect orders | Central config + test all 9 combinations; deploy at low-traffic time; owner sign-off |
| Contact/WhatsApp link normalisation | Breaking the sales channel | Change only after owner confirms destination; click-test each CTA |
| Converting homepage to Server Component | Interactive regressions, hydration differences | Keep visual output identical; screenshot diff mobile/tablet/desktop |
| Changing `FadeIn` behaviour | Visual change of animations | Keep same animation post-hydration; review with owner |
| Enabling typography plugin | Article visual change | Preview; scope with `not-prose` where needed, or skip |
| Text de-stuffing | Short-term ranking volatility | Current visibility is minimal; change gradually, measure in GSC |
| Touching `/canales/kids` | Losing the best CTR page | Only global technical fixes; no content/title change |
| Removing unused dependencies | Build break | Remove one group at a time; `next build` after each |
| Security headers (CSP) | Blocking GA/fonts/images | Start with report-only CSP |
| Protected content (`lib/canales-data.ts`, sliders, EPG) | Copyright/functional risk | Do not edit data; only template/metadata code; text in data reviewed by authorized person |

---

## 20. Files and Components Affected

| File | Issues | Phase |
|---|---|---|
| `app/layout.tsx` | SD-01/03/06/07/09, CAN-01, PRICE-01 (P-4), PERF-05, SEO-06, TECH-11 | 1, 3 |
| `lib/seo.ts` | META-02 (title suffix), CONTACT centralisation, claims (USPS) | 1, 3 |
| **new** `lib/pricing.ts` | PRICE-01 | 1 |
| `app/components/PricingSection.tsx` | PRICE-01 (P-1/2/3), SEO-01, TECH-07, UI-09 | 1, 2, 3 |
| `app/page.tsx` | PERF-01/02/03, UI-01/02, CONT-01, SEO-01…04, P-7 | 1, 2, 3 |
| `app/components/AnimatedSection.tsx` | PERF-02 | 1 |
| `app/components/AnimatedCounter.tsx` | TECH-07 | 1 |
| `app/components/MovieSlider.tsx`, `PartnerSlider.tsx` | PERF-03/04, UI-03 (component logic only; assets protected) | 1, 2 |
| `app/components/Header.tsx` | PERF-09/11, UI-10 | 2 |
| `app/components/Footer.tsx` | LINK-01, SEO-01 | 1, 3 |
| `app/components/FloatingWhatsApp.tsx` | TECH-09/10, PERF-10, UI-08 | 1, 2 |
| `app/components/loading.tsx` | TECH-06 | 1 |
| `app/components/GlobalServerMap.tsx` | TECH-03 (unused) | 1 |
| `app/not-found.tsx` | LINK-01, TECH-15, CAN-01 | 1 |
| `app/sitemap.ts` | SM-01 | 1 |
| `next.config.ts` | RED-01 (alt.), TECH-04/05, SEC-03 | 1 |
| `app/globals.css` | TECH-02 | 2 |
| `package.json` / lockfile | TECH-03 | 1 |
| `app/planes/layout.tsx`, `app/planes/page.tsx` | SD-03/04, P-5, CONT-02 | 1, 3 |
| `app/opiniones/layout.tsx`, `app/opiniones/page.tsx` | SD-02, LINK-01, TECH-08 | 1, 3 |
| `app/sobre-nosotros/layout.tsx`, `page.tsx` | SD-02, CONT-03 | 3 |
| `app/instalacion/layout.tsx`, `page.tsx` | SD-04/05, CONT-01 | 3 |
| `app/preguntas-frecuentes/layout.tsx`, `page.tsx` | CONT-02, SD-04, CONT-01 | 1, 3 |
| **new** `app/atencion-al-cliente/layout.tsx` | CAN-01 | 1 |
| `app/atencion-al-cliente/page.tsx` | TECH-09 | 1 |
| `app/soporte/page.tsx` | BLOG-01, SEO-03 | 1, 3 |
| `app/soporte/[slug]/page.tsx` | BLOG-01, SD-08, META-02, P-6, TECH-09 | 1, 3 |
| `lib/blog.ts` | IMG-01, PERF-07, SEO-05/07, P-9, SEC-04 (site's own articles — not protected IPTV content) | 1, 3 |
| `app/canales/[slug]/page.tsx` | META-01, TECH-12, SEO-04 (template only) | 1, 3 |
| `lib/canales-data.ts` | **Protected — do not edit data.** Only consume existing `pageTitle`/`metaDescription` fields after authorized review | special handling |
| `app/politica-*`, `app/terminos-y-condiciones/page.tsx` | META-02, CONT-01, LINK-01 (`/contact`) | 1, 3 |
| Vercel project settings | RED-01, TECH-01 | 1 |

---

## 21. Phase 1 — Performance and Technical Fix Plan

Order matters; each step ends with `next build` + smoke test.

1. **Baseline:** commit current working copy as-is (with owner approval), connect Vercel to Git, record Lighthouse (mobile/desktop) for `/`, `/planes`, one article, one channel page; save GSC export as baseline.
2. **RED-01:** Vercel Domains → `www` 308 → apex. Verify both `http://www` and `https://www` reach apex in one hop.
3. **PRICE-01:** create `lib/pricing.ts` with approved prices; wire P-1, P-2 (keep message format), P-6, P-7; recalc/remove the 65 % claim (owner); Spanish currency formatting.
4. **Structured data (technical part):** remove root `Product`, `FAQPage`, `WebPage`, `SearchAction`; one Offer schema on `/planes` from `lib/pricing.ts`; remove `HowTo` and duplicate blocks; ratings removed or kept only after owner verification (SD-02).
5. **CAN-01 / metadata plumbing:** `atencion-al-cliente/layout.tsx`; no inherited canonical; 404 metadata; channel pages OG self-URL; fix title suffix in `generateSEOMetadata`; stop "..." truncation (add `seoTitle` field).
6. **BLOG-01 (technical):** Spanish template strings, `es-ES`/`es_ES`, remove `nl` hreflang, `BlogPosting` schema, `es-ES` dates.
7. **LINK-01 / IMG-01 / SM-01:** fix broken links; optional `/pakketten` 301; add missing images (owner supplies) ; generate sitemap programmatically with real dates.
8. **Rendering:** SSR `PricingSection` on home; visible-by-default `FadeIn`; FAQ answers always in DOM; homepage → Server Component with client islands; slim blog data for teasers.
9. **Assets/fonts:** trim font weights, remove useless preconnects; 1200×630 OG image; square logo in schema; inline article image dimensions + lazy.
10. **Cleanup:** remove unused deps/files (TECH-03) one group at a time; define/repair loader (TECH-06); `nl-NL` → `es-ES` (TECH-07); shared flag component with unique IDs (TECH-12); `error.tsx`; re-enable lint in builds after fixing errors (TECH-04).
11. **Contact links (TECH-08/09):** only after owner confirms the official number/destination — centralise in `CONSTANTS.CONTACT`, fix malformed URLs, HTTPS.
12. **Security headers** (report-only CSP first).
13. **GSC:** Manual Actions check; resubmit sitemap; URL Inspection → Request indexing for: `/soporte/instalar-ibo-player-pro-smart-tv-firestick`, `/planes`, `/opiniones`, `/canales/espana`, `/canales/latinoamerica`, `/canales/sport`, `/preguntas-frecuentes`, `/instalacion`, `/atencion-al-cliente`, `/soporte`; "Validate fix" on each Coverage issue.

## 22. Phase 2 — UI, UX and Responsive Fix Plan

(Preserve colours, fonts, layout and components.)

1. UI-01 H1 spacing on mobile; UI-02 spelling (authorized text).  
2. A11y: MovieSlider — make the whole marquee decorative (`aria-hidden`, `tabIndex=-1`, `alt=""`) or keep buttons focusable outside an aria-hidden container; Spanish `aria-label`.  
3. Empty/`#` links: real URLs or remove anchors; add `aria-label` to icon-only links.  
4. `MotionConfig reducedMotion="user"`; pause marquees off-screen; disable `animate-ping` for reduced motion.  
5. Contrast and minimum font size audit (axe/Lighthouse) — adjust opacity values minimally (e.g. `/60`→`/75`) only where failing.  
6. Mobile menu: focus trap + return focus; render drawer links only when open.  
7. FloatingWhatsApp: stop infinite bubble cycle (show once/twice); ensure it does not cover sticky CTAs on ≤ 375 px.  
8. Accordions: keep answers in DOM with CSS collapse; `aria-controls`.  
9. Blog article typography: decide on typography plugin vs explicit classes; fix `[&>h2]` selectors to match content structure; preview on mobile/tablet/desktop.  
10. Test matrix: 360×800, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080; Chrome, Safari iOS, Firefox.

## 23. Phase 3 — Complete SEO Fix Plan

1. **Schema (content part):** Organization/WebSite with accurate details; `/planes` Offers from config; truthful reviews only; BlogPosting with real authors/dates; Spanish BreadcrumbList on all non-home pages + visible breadcrumbs.  
2. **Metadata:** unique ≤60-char titles and ~150-char descriptions for every page; fix legal-page titles; blog `seoTitle`; channel-page descriptions using existing data fields after authorized review (no third-party brand stuffing).  
3. **Headings:** reduce homepage to ~15–20 meaningful headings; remove duplicate "Deportes en Directo"; footer/card labels non-heading; logical H2→H3 order everywhere.  
4. **De-stuffing (authorized text):** reduce focus-keyword interpolations to natural frequency; replace styling `<strong>` with `<span>`; natural CTA anchors ("Ver planes", "Ver canales"); descriptive alts (decorative → `alt=""`).  
5. **Internal linking:** homepage categories → `/canales/*`; topical related posts; contextual links from articles to `/instalacion`, `/canales/*`; title-only anchors in cards.  
6. **Canonicals/hreflang:** self-canonical on every indexable page; `es-ES` (+ optional `x-default`) only.  
7. **Sitemap/robots:** complete sitemap with real `lastmod`; keep robots as is.  
8. **Blog SEO:** Spanish template, real dates, author entity, consolidate cannibalising posts (301 merged posts to the survivor), fix images, unique intros.  
9. **Pricing:** approved prices everywhere (UI, schema, sidebar, "Desde X €/mes", article mentions after editorial review).  
10. **Claims:** single owner-approved values for catalogue size, uptime, reviews; remove unverifiable superlatives where needed.  
11. **Seobility target:** re-run homepage + full-site crawl; aim ≥ 92 % on-page; document that External Factors depend on backlinks.  
12. **External (separate strategy, not code):** genuine brand mentions, partner/app-guide citations, Spanish tech communities — no paid links, PBNs or link schemes.

## 24. Final Testing and Verification Strategy

| Area | Test | Pass criterion |
|---|---|---|
| Build | `next build` (lint + types enabled) | 0 errors |
| Redirects | `curl -I` http/https × www/apex, `/pakketten` | One-hop 308 to `https://mejoriptv.org/…` |
| Canonicals/meta | Script over prerendered HTML (as in this audit) | Unique titles ≤ 60 chars, self canonicals, no `nl` hreflang, own OG URL |
| Structured data | Rich Results Test + validator.schema.org for `/`, `/planes`, `/opiniones`, article, channel page | No errors; no duplicate types; prices = config |
| Prices | Unit test on `lib/pricing.ts`; manual check of 9 combinations incl. WhatsApp text | 100 % match approved table |
| Links | Seobility / Screaming Frog crawl | 0 internal 4xx, 0 `href="#"` |
| Images | Crawl image URLs | 0 × 404 |
| Sitemap | Fetch live `sitemap.xml` | All indexable URLs once, correct lastmod |
| Performance | Lighthouse mobile/desktop + PSI before/after (3 runs median) | LCP/CLS/TBT not worse; target LCP < 2.5 s, CLS < 0.1, INP < 200 ms (field) |
| Bundle | `@next/bundle-analyzer` | Homepage chunk without article HTML |
| A11y | axe + keyboard walkthrough | No critical violations |
| Responsive | Screenshot diff at 6 breakpoints | No visual regression vs baseline |
| Functionality | Click-test every CTA, WhatsApp link, trial button, channel "show more", menu | Identical behaviour (except approved fixes) |
| GSC | Coverage validation, URL Inspection, Performance weekly | Indexed count trending up; no manual action |
| Seobility | Homepage + full crawl | ≥ 92 % on-page (target) |

---

## Appendix A — Phase 0 compliance confirmation

1. **No existing project files were modified.** Only `Analyse.md` was created. (`lib/blog.ts` was already modified/uncommitted before this audit.)  
2. **Protected content not inspected or extracted:** channel lists, EPG, catalogue data and media assets were not opened or reproduced; only data-model interfaces, helper functions, category slugs and the presence of brand names in category metadata were noted (names not reproduced).  
3. **No service functionality changed.**  
4. **No prices changed.**  
5. **No deployment, commit or dependency change occurred.** Live-site checks were read-only HTTP requests.  
6. `Analyse.md` exists in the project root.  
7. Findings are evidence-based (file:line, build output, live responses, GSC data); unverified items are labelled.  
8. **Missing data:** GSC Manual Actions/Security reports, CWV/PageSpeed field data, Seobility raw export/full-site crawl, owner confirmation of reviews, contact numbers and order destinations, the 20 missing blog images.

## Appendix B — References (Google Search Central)

* Review snippet guidelines: https://developers.google.com/search/docs/appearance/structured-data/review-snippet  
* Self-serving reviews change: https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful  
* General structured data guidelines (manual actions): https://developers.google.com/search/docs/appearance/structured-data/sd-policies  
* HowTo/FAQ rich result changes: https://developers.google.com/search/blog/2023/08/howto-faq-changes  
* Documentation updates log (FAQ rich result deprecation, 2026): https://developers.google.com/search/updates  
* Spam policies (keyword stuffing, scaled content abuse): https://developers.google.com/search/blog/2024/03/core-update-spam-policies  
* Supported structured data gallery: https://developers.google.com/search/docs/appearance/structured-data/search-gallery  

Official requirements (Google) vs optional recommendations vs Seobility heuristics are distinguished in §7 and §12; heading counts, `<strong>` counts and anchor length are Seobility heuristics, not Google ranking requirements.
