# Phase 1 Report: Technical, Performance, Pricing and GSC Fixes

**Site:** https://mejoriptv.org (market: Spain, language: es-ES)
**Date:** 2026-12-05
**Base commit:** `f8eeaec` (`origin/main`, "Update sitemap.ts", 2026-10-14). This is the commit production is built from.
**Status of the work:** done in the local working tree only. **Nothing has been committed, pushed or deployed.** Vercel settings have not been changed.

Status labels used: **FIXED**, **VERIFIED**, **NEEDS OWNER ACTION**, **DEFERRED**, **NOT FIXED — EXPLANATION**.

---

## 1. GitHub sync result

| Step | Result |
|---|---|
| `git fetch` | `origin/main` was 6 commits ahead of local `main`: fbad510, b08d767, 4df75b3, 3abe895, 3255325, f8eeaec |
| Divergence check | Local `main` had **no local commits** that weren't on the remote. The only local change that conflicted was the uncommitted `lib/blog.ts`. |
| Comparison of local `lib/blog.ts` with the remote | The local uncommitted file is **byte-identical to commit 4df75b3** (0 differing lines, ignoring CR/LF). The newer remote commits 3abe895 and 3255325 only extend it (they fix image paths and add posts). Nothing local would be lost. |
| Sync method | Fast-forward of `main` to `origin/main` (`f8eeaec`), after backing up the local file (see §2). No merge, rebase, reset or forced checkout. |
| Production vs Git | Live `sitemap.xml` timestamp 2026-10-14T20:14:37Z = commit time of f8eeaec (13:14 PDT). Production is built from `origin/main`, so audit finding **TECH-01** ("production ≠ Git") was caused by the stale local copy, not by an out-of-band deploy. **TECH-01: VERIFIED (no longer applies).** |

## 2. How local and remote changes were preserved

* The local, uncommitted `lib/blog.ts` was preserved in three independent places before syncing:
  1. `git stash` entry `stash@{0}`, "phase1-backup: local lib/blog.ts (identical to 4df75b3)". **Kept. Do not drop it until you have confirmed the posts.**
  2. A file copy plus a patch in the session scratchpad (`backup-phase1/blog.ts.local-uncommitted`, `local-uncommitted.patch`, plus a copy of `Analyse.md`). The scratchpad is temporary, so the stash is the durable copy.
  3. Upstream commit `4df75b3`, which contains the same content.
* No blog content was selected or discarded. Local and remote were the same content, so there was no conflict to resolve.
* All 12 posts in the synced `lib/blog.ts` are intact. The only Phase 1 edit to that file is one price string (§5).
* `Analyse.md` (untracked) is preserved unchanged.
* No commit, push, deploy, reset, `checkout --`, `clean` or other destructive Git command was run.

## 3. Files changed

`git diff --stat` against `f8eeaec`: **23 files changed, 471 insertions(+), 794 deletions(-)**, plus 4 new files.

| File | Change | Audit IDs |
|---|---|---|
| **new** `lib/pricing.ts` | Single source of truth for the 9 approved prices; es-ES formatting; savings calculation; `getAllPlans()` for schema | PRICE-01, TECH-07, UI-09 |
| **new** `lib/content-images.ts` | Server-side helper: adds real `width`/`height` (read from the image file header), `loading="lazy"` (except the first image) and `decoding="async"` to `<img>` tags in article HTML | PERF-07 |
| **new** `app/atencion-al-cliente/layout.tsx` | Own title, description, canonical, OG; ContactPage + BreadcrumbList JSON-LD | CAN-01 |
| **new** `app/error.tsx` | Spanish route error boundary (retry / back to home) | TECH-15 |
| `app/components/PricingSection.tsx` | Prices from `lib/pricing`; es-ES format; "Ahorra 65 %" claim recalculated. WhatsApp functions **unchanged** | PRICE-01 (P-1, P-3), TECH-07, UI-09 |
| `app/page.tsx` | Now a Server Component: pricing, sliders and FAQ are in the server HTML; blog teaser uses only 3 slim objects (no article HTML in the JS bundle); own metadata + WebPage schema; "Desde 4,92 € / mes" from `lib/pricing` | PERF-01, PERF-03, PRICE-01 (P-7), SD-07 |
| `app/components/AnimatedSection.tsx` | Content is visible in the server HTML; only off-screen blocks are hidden after hydration and fade in on scroll (same timing and easing) | PERF-02 |
| `app/layout.tsx` | Removed site-wide Product/AggregateRating, FAQPage and WebPage schema; Organization now has `logo.png`, the official phone, and no TollFree; removed the broken SearchAction; removed unused Montserrat and 1 Poppins weight; removed useless preconnects; removed the missing safari-pinned-tab icon; OG/Twitter images | SD-01, SD-02, SD-03 (P-4), SD-06, SD-07, SD-09, PERF-05, SEO-06, TECH-11 |
| `app/planes/layout.tsx` | One Product with 9 Offers generated from `lib/pricing` (matches visible prices), no rating; removed the mismatched FAQPage | SD-03 (P-5), SD-04, SD-10 |
| `app/planes/page.tsx`, `app/preguntas-frecuentes/page.tsx` | FAQ answers are always in the DOM (`hidden` when collapsed) | CONT-02 / UI-11 |
| `app/opiniones/layout.tsx` | Removed self-declared Product/AggregateRating/Review schema | SD-01, SD-02 |
| `app/opiniones/page.tsx` | `/pakketten` → `/planes` (non-WhatsApp link) | LINK-01 |
| `app/sobre-nosotros/layout.tsx` | Removed self-serving Organization `aggregateRating` | SD-02 |
| `app/instalacion/layout.tsx` | Removed HowTo (retired; claimed cost 0.00), the mismatched FAQPage and a duplicate Organization | SD-04, SD-05 |
| `app/not-found.tsx` | Server component with its own `noindex` metadata; `/pricing` → `/planes` ×2; removed the Unsplash fallback | CAN-01, LINK-01, TECH-05, TECH-15 |
| `app/politica-de-garantia/page.tsx` | `/contact` → `/atencion-al-cliente` | LINK-01 |
| `app/canales/[slug]/page.tsx` | Metadata only: canonical, hreflang es-ES/x-default, OG/Twitter with the page's own URL. Title and description text **unchanged**; channel data untouched | META-01 |
| `app/soporte/page.tsx` | Spanish locale: description, OG/Twitter, hreflang, `og:locale`, Blog schema `inLanguage`, breadcrumb, dates, Dutch UI strings translated; Dutch keyword list removed; invalid Twitter handle removed | BLOG-01, UI-13, TECH-07, SEO-06 |
| `app/soporte/[slug]/page.tsx` | Spanish locale (as above); full titles (no "…" truncation); BlogPosting schema (es-ES, real `dateModified`, Organization author, logo); sidebar prices from `lib/pricing`; inline image dimensions and lazy loading. WhatsApp hrefs and messages **unchanged** | BLOG-01, SD-08, META-02, TECH-16, PRICE-01 (P-6), PERF-07, UI-13 |
| `app/components/AnimatedCounter.tsx` | `nl-NL` → `es-ES` number format | TECH-07 |
| `app/components/loading.tsx`, `app/globals.css` | Defined the missing `animate-indeterminate` keyframes (with reduced-motion fallback); the bar no longer gets stuck on same-page hash links or Ctrl/Cmd-clicks | TECH-06 |
| `app/sitemap.ts` | Generated from routes and data; all canonical URLs; real `lastmod` for posts only | SM-01 |
| `lib/seo.ts` | Added `CONTACT.officialPhone`; `generateSEOMetadata` avoids a double brand and adds absolute canonical, OG URL and images. `CONTACT.phone` (WhatsApp) **unchanged** | META-02, CAN-01, SD-09 |
| `lib/blog.ts` | One price string: "~55€ al año" → "59€ al año" (the "Suscripción Premium (Anual)" row) | PRICE-01 (P-9) |
| `next.config.ts` | www → apex redirect, `/pakketten` → `/planes`, 4 security headers; removed `output: 'standalone'`, the picsum host and `transpilePackages: ['motion']` | RED-01, LINK-01, SEC-03, SEC-08, TECH-05 |

**Not changed (protected):** `lib/channels.ts`, `lib/epg.ts`, `lib/canales-data.ts`, `app/components/FloatingWhatsApp.tsx`, every WhatsApp URL and message, auth, APIs, payment, order and activation logic, channel listings, EPG, VOD and media assets. `git diff --stat` shows 0 lines for the protected files.

## 4. Audit IDs fixed

| ID | Status | Notes / verification |
|---|---|---|
| IDX-01 | FIXED (root causes on our side) | Caused by SD-01/02/03, BLOG-01, CAN-01, which are fixed below. CONT-01 and CONT-03 are content work (Phase 3). Manual Actions and Security confirmed clean by the owner. |
| PRICE-01 | FIXED + VERIFIED | §5 |
| SD-01 | FIXED + VERIFIED | No Product/AggregateRating on any URL except `/planes` (Product, 9 offers, no rating) |
| SD-02 | FIXED + VERIFIED | All self-declared ratings and reviews removed from JSON-LD (root, `/opiniones`, `/sobre-nosotros`). Visible rating text remains → §15 |
| SD-03 | FIXED + VERIFIED | Schema offers = visible prices = approved table |
| SD-04 | FIXED + VERIFIED | At most one FAQPage per URL (`/preguntas-frecuentes`, 24 Q = 24 visible). No duplicate Product or Organization |
| SD-05 | FIXED | HowTo removed; only one FAQPage kept, where all Q&A is visible (no rich result expected, still valid) |
| SD-06 | FIXED | SearchAction to a 404 removed |
| SD-07 | FIXED | Homepage WebPage only on `/` |
| SD-08 | FIXED + VERIFIED | BlogPosting, `es-ES`, publisher logo, `dateModified` = `updatedAt`. All image URLs return 200 |
| SD-09 | FIXED (partially) | logo = `logo.png`, official telephone, TollFree removed. `sameAs` not added: no real social URLs exist (§15) |
| SD-10 | FIXED | Single offer set: `InStock`, EUR, no conflicting `priceValidUntil` |
| BLOG-01 | FIXED + VERIFIED | No `nl-NL`, `nl_NL`, `nl-BE` or Dutch UI string left in the blog HTML (checked hub + article). Dutch **WhatsApp messages** remain because they are protected → §7, §15 |
| UI-13 | FIXED | Blog interface text translated (template only; article bodies untouched) |
| CAN-01 | FIXED + VERIFIED | `/atencion-al-cliente`: own title and canonical; 404: own title, `noindex`, no canonical |
| META-01 | FIXED + VERIFIED | Channel pages: self canonical, `og:url`, `og:locale es_ES`, hreflang |
| META-02 | FIXED (partially) | No more "…" truncation; no double brand. Shortening titles to ≤60 characters is a copywriting change → DEFERRED (Phase 3) |
| RED-01 | FIXED in code + NEEDS OWNER ACTION | `Host: www.mejoriptv.org` → 308 `https://mejoriptv.org/...` (path and query kept). Configuring it in Vercel is recommended (§15) |
| LINK-01 | FIXED + VERIFIED | `/pakketten`, `/pricing` ×2, `/contact` fixed; `/pakketten` also 308 → `/planes`. Footer `href="#"` social links → §15 |
| SM-01 | FIXED + VERIFIED | §11 |
| CONT-02 / UI-11 | FIXED + VERIFIED | §8 / browser test: answers in the server HTML; open and close works |
| PERF-01 | FIXED + VERIFIED | Homepage route JS 446.8 KB → 174.3 KB (uncompressed); article HTML no longer in the homepage bundle |
| PERF-02 | FIXED + VERIFIED | 0 `opacity:0` in the homepage server HTML (was 28, including the H1) |
| PERF-03 | FIXED + VERIFIED | Pricing, sliders and FAQ are server-rendered; no `isMounted` placeholders |
| PERF-05 | FIXED + VERIFIED | Font files 25 → 12 |
| PERF-07 | FIXED + VERIFIED | Inline article images have real dimensions (checked against PIL for all 28 files: 0 mismatches) plus lazy/async loading |
| TECH-05 | FIXED | picsum host, Unsplash fallback and `transpilePackages: ['motion']` removed |
| TECH-06 | FIXED | Keyframes defined; the bar no longer sticks on hash/modified clicks |
| TECH-07 | FIXED + VERIFIED | es-ES dates, numbers and prices ("4,92 €") |
| TECH-11 | FIXED | Missing safari-pinned-tab link removed |
| TECH-15 | FIXED | `app/error.tsx` added; 404 metadata fixed |
| TECH-16 | FIXED | Spanish fallback title |
| SEC-03 | FIXED + VERIFIED | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. CSP not added (it needs testing with GA and third-party scripts) → DEFERRED |
| SEC-08 | FIXED | Unused remote image host removed |
| SEO-06 | FIXED | OG image declared at 1200×630 through Next metadata, Organization logo is a logo, invalid Twitter handle removed |
| SEO-08 | FIXED | Same as TECH-07 |
| UI-09 | FIXED + VERIFIED | §5 |
| TECH-01 | VERIFIED (not a defect) | §1 |
| IMG-01 | VERIFIED (not a defect in production) | The Phase 0 finding came from the stale local `blog.ts`; the synced remote version points to existing images (all 200) |
| TECH-13 | FIXED (partially) | `suppressHydrationWarning` removed from the edited schema scripts; the remaining uses (`<html>`/`<body>` and a few layouts) are harmless → DEFERRED |
| TECH-03 | NOT FIXED — EXPLANATION | Unused files (`GlobalServerMap.tsx`, `hooks/use-mobile.ts`, `lib/utils.ts`) verified to have no imports, so they are not in any bundle. Removing them or unused dependencies changes the lockfile and Vercel install with no runtime gain → DEFERRED to a separate clean-up commit |
| TECH-08, TECH-09, SEC-04, SEC-05, SEC-07 | NOT FIXED — EXPLANATION | They involve WhatsApp numbers, URLs or messages, which are protected → §7, §15 |

## 5. Pricing changes and the 9-combination check

**Single source:** `lib/pricing.ts`. Every price shown on the site, the schema and the WhatsApp order text (via the unchanged `handleWhatsAppRedirect`, which reads the same table) now comes from it.

Price sources from the audit (§14 of Analyse.md):

| Source | Before | After | Status |
|---|---|---|---|
| P-1 PricingSection table | 29/45/75 · 45/75/115 · 65/99/175 | approved table via `lib/pricing` | FIXED |
| P-2 WhatsApp order text | old price | new price; message format **unchanged** | VERIFIED |
| P-3 "¡Ahorra un 65% hoy!" | unsupported 65 % | "¡Ahorra un X% frente al plan de 3 meses!", calculated: **49 %** (1 device: 59 vs 4×29 = 116), **46 %** (2: 75 vs 140), **45 %** (3: 99 vs 180), rounded down | FIXED |
| P-4 root ProductSchema | 25/35/49/110/150 | removed | FIXED |
| P-5 `/planes` schema | 25/35/49 | 9 offers from `lib/pricing` | FIXED |
| P-6 article sidebar | "€45,00" / "€75,00" (Dutch) | "39,00 €" (6 months) / "59,00 €" (12 months), 1 device | FIXED |
| P-7 "Desde 4,08 € / mes" ×2 | 4,08 € | **4,92 €** (59 / 12, the lowest monthly equivalent) | FIXED |
| P-8 cable and competitor ranges (60–120 €, 15–30 €) | — | unchanged (not our prices) | VERIFIED |
| P-9 blog "~55€ al año" | ~55 € | 59 € | FIXED |

**9-combination check.** Headless Chrome against the production build, on both `/` and `/planes`. For each device count, click the device button, read the cards, then click each "Comprar" button and capture the WhatsApp URL (`window.open` intercepted, nothing sent):

| Devices | 3 months | 6 months | 12 months | Monthly (3/6/12) | Savings badge | WhatsApp text (captured) |
|---|---|---|---|---|---|---|
| 1 | 29 € ✅ | 39 € ✅ | 59 € ✅ | 9,67 / 6,50 / 4,92 € | 49 % | "…3 meses para 1 dispositivo por €29." / "…€39." / "…€59." ✅ |
| 2 | 35 € ✅ | 45 € ✅ | 75 € ✅ | 11,67 / 7,50 / 6,25 € | 46 % | "…€35." / "…€45." / "…€75." ✅ |
| 3 | 45 € ✅ | 59 € ✅ | 99 € ✅ | 15,00 / 9,83 / 8,25 € | 45 % | "…€45." / "…€59." / "…€99." ✅ |

* Identical results on `/` and `/planes`. All WhatsApp URLs go to the same unchanged host (`https://live-support.netlify.app/?text=`).
* `/planes` JSON-LD: 9 offers, `29.00 … 99.00 EUR`, which match the table exactly.
* Homepage server HTML (no JS) contains the 1-device prices and "Desde 4,92 € / mes".
* **Old-price re-grep** across `app/` and `lib/` for 25/35/49/110/150 €, 45/75/115, 65/99/175, "4,08", "€45,00", "€75,00", "~55", "65 %": **0 hits**. Exception: market or cable examples in blog prose (3 €, 7 €, 36 €, 84 €, "110€ - 150€ / mes" for streaming bundles). These are not our prices, are left untouched, and remain consistent (59 €/year < "Menos de 5€ / mes").
* Checkout, payment, activation and order processing are **unchanged**: the order flow is still the same WhatsApp message.

## 6. Telephone changes

* Added `CONTACT.officialPhone = '+34 933254558'` in `lib/seo.ts`.
* It is used **only** where the site identifies its official telephone in structured data: `Organization.telephone` and `Organization.contactPoint.telephone` (root layout, rendered on every page). Verified on all 13 checked routes: `tel=+34 933254558`.
* `contactType: 'customer service'`; the incorrect `TollFree` option was removed.
* `CONTACT.phone` (the existing number embedded in WhatsApp links) is **not changed**, and a code comment marks it as protected.
* No visible page labels a number as the "official telephone". The number shown on `/atencion-al-cliente` is labelled "WhatsApp" and links to WhatsApp support, so it was left untouched. If you also want the official number **shown** on the contact page or footer, that is a visible content change → §15.

## 7. WhatsApp preservation

* `git diff HEAD` filtered for `wa.me|whatsapp|live-support|support-tv|CONTACT.phone|encodeURIComponent|text=`. The only matching changed lines are:
  * the schema `telephone` switching to `officialPhone` (structured data, not a WhatsApp link);
  * two **visible labels** in the article sidebar ("Snelle Support via WhatsApp" → "Soporte rápido por WhatsApp", "Direct WhatsApp Contact" → "Contactar por WhatsApp"). The button `href` is unchanged;
  * removed FAQ schema text that mentions WhatsApp (JSON-LD only).
* **No WhatsApp URL, destination, number, message template, number-selection or routing logic was changed.** `FloatingWhatsApp.tsx` has 0 changed lines. The `handleWhatsAppRedirect` and `handleFreeTrialRedirect` functions in `PricingSection.tsx` are byte-identical. `whatsappIboMsg` and `whatsappSubMsg` in the article template are unchanged.
* Browser test: all 18 order clicks produced the expected unchanged URL format (§5).
* Known WhatsApp issues **left as they are on purpose** (protected) → §15: Dutch prefilled messages in the article sidebar; malformed `live-support.netlify.app/<number>&text=` URLs (no `?`); plain-`http` `support-tv.online` links inside articles; a different number in `app/opiniones/page.tsx`.

## 8. Structured data

JSON-LD was extracted from the production build HTML of 13 routes and parsed. **All blocks are valid JSON.**

| Route | JSON-LD after Phase 1 |
|---|---|
| All pages | Organization (`@id /#organization`, logo.png, official phone, no rating) · WebSite (`@id /#website`, es-ES, no SearchAction) |
| `/` | + WebPage (`/#webpage`) |
| `/planes` | + Product (9 Offers from `lib/pricing`, no rating) · BreadcrumbList |
| `/preguntas-frecuentes` | + FAQPage (24 Q, generated from the visible list) · BreadcrumbList |
| `/soporte` | + WebPage · Blog (es-ES, 12 BlogPosting refs) · BreadcrumbList (Inicio › Blog) |
| `/soporte/<slug>` | + BlogPosting (es-ES, published/modified dates, Organization author, publisher logo) · BreadcrumbList |
| `/instalacion` | + WebPage · BreadcrumbList |
| `/opiniones` | + BreadcrumbList · WebPage |
| `/sobre-nosotros` | + AboutPage · BreadcrumbList |
| `/atencion-al-cliente` | + ContactPage · BreadcrumbList |
| `/canales/*`, 404 | Organization + WebSite only |

* Removed:
  * site-wide Product + AggregateRating + Offers (old prices);
  * self-serving ratings and reviews (`/opiniones`, `/sobre-nosotros`);
  * HowTo;
  * the FAQPage objects whose questions didn't match the page (`/planes`, `/instalacion`, root);
  * the broken SearchAction;
  * duplicate Organization objects.
* **Owner action:** run Google's Rich Results Test and the Schema Markup Validator on the deployed URLs after deployment (lab validation here was a JSON parse plus a manual type and field check).

## 9. Redirects and canonicals

| Check (local production build) | Result |
|---|---|
| `Host: www.mejoriptv.org` `/planes?x=1` | **308** → `https://mejoriptv.org/planes?x=1` ✅ |
| `/pakketten` | **308** → `/planes` ✅ |
| `/img/blog//article-7/image-1.webp` (double slash in one article) | 308 → normalised path → 200 (works, 1 extra hop; content fix → §15) |
| Canonical `/` | `https://mejoriptv.org` ✅ |
| Canonical `/planes`, `/atencion-al-cliente`, `/canales/espana`, `/canales/kids`, `/soporte`, article, `/opiniones`, `/sobre-nosotros`, `/instalacion`, `/preguntas-frecuentes` | Self-referencing absolute URL, `og:url` identical ✅ |
| 404 (`/no-existe`) | HTTP 404, title "Página no encontrada \| Mejor IPTV", `robots: noindex`, no canonical ✅ |
| hreflang | `es-ES` + `x-default` (self) on all indexable routes checked; no `nl-*` anywhere ✅ |
| `<html lang>` | `es` on all routes ✅ |
| `og:locale` | `es_ES` on all routes ✅ |

Metadata checked on the required page types:

| Page | Title |
|---|---|
| Home | "Mejor IPTV España - Suscripción 4K sin Cortes y Prueba 24h" |
| Pricing | "Suscripción IPTV España - Fútbol, Cine y Series sin Cortes" |
| Article | "Cómo Instalar y Configurar IBO Player Pro en Smart TV y Firestick (2026)" (full, no "…") |
| Channel | "Canales de España en IPTV \| +220 Canales \| Mejor IPTV" (text unchanged) |
| `/canales/kids` | Title and content unchanged; only canonical, OG and hreflang added |
| 404 | see above |

## 10. Performance before/after

**Lab data only.** Lighthouse 13.7.0, local production build (`next start` on localhost, no CDN or Brotli, so absolute numbers aren't comparable to field data), headless Chrome. Mobile = default Lighthouse mobile emulation (Moto G Power, slow 4G, 4× CPU); desktop = `--preset=desktop`. **Median of 3 runs** per page and form factor. Before = clean build of `f8eeaec`; after = this working tree.

| Page | Form | Perf | LCP (s) | FCP (s) | TBT (ms) | CLS | SI (s) | Transfer (KB) |
|---|---|---|---|---|---|---|---|---|
| /canales/espana | desktop | 100 → 99 | 0.34 → 0.32 | 0.34 → 0.32 | 78 → 93 | 0.013 → 0.013 | 0.55 → 0.48 | 613 → 585 |
| /canales/espana | mobile | 74 → 75 | 1.08 → 1.10 | 1.08 → 1.10 | 1449 → 1328 | 0.000 → 0.000 | 1.67 → 1.58 | 616 → 588 |
| / | desktop | 98 → 99 | 0.60 → 0.70 | 0.37 → 0.42 | 114 → 76 | 0.008 → 0.025 | 0.86 → 0.93 | 941 → 915 |
| / | mobile | 47 → 74 | 6.41 → 1.24 | 1.09 → 1.24 | 2430 → 1364 | 0.000 → 0.000 | 2.84 → 2.15 | 748 → 720 |
| /planes | desktop | 98 → 97 | 0.66 → 0.66 | 0.41 → 0.35 | 86 → 128 | 0.026 → 0.051 | 0.96 → 0.68 | 736 → 705 |
| /planes | mobile | 74 → 74 | 2.02 → 1.99 | 1.09 → 1.09 | 1404 → 1377 | 0.000 → 0.000 | 2.14 → 1.73 | 656 → 625 |
| /soporte/instalar-ibo-player-pro-smart-tv-firestick | desktop | 100 → 99 | 0.54 → 0.41 | 0.36 → 0.36 | 73 → 73 | 0.008 → 0.008 | 0.81 → 0.72 | 1239 → 982 |
| /soporte/instalar-ibo-player-pro-smart-tv-firestick | mobile | 76 → 77 | 2.07 → 1.61 | 1.09 → 1.09 | 1065 → 886 | 0.000 → 0.000 | 1.48 → 1.57 | 1208 → 949 |

Values are before → after. Article = `/soporte/instalar-ibo-player-pro-smart-tv-firestick`.

**What the measurements show (lab data only):**

* **Homepage, mobile:**
  * Performance 47 → 74;
  * LCP 6.41 s → 1.24 s. Before, the hero H1 was server-rendered at `opacity:0` and waited for hydration plus a 0.7 s animation (PERF-02).
  * TBT 2430 → 1364 ms, because the article HTML left the homepage bundle (PERF-01).
* **Article:**
  * mobile LCP 2.07 → 1.61 s and TBT 1065 → 886 ms;
  * transfer about 1.2 MB → about 0.95 MB on both form factors (lazy inline images).
* **`/planes` and `/canales/espana`:** essentially unchanged; differences are within run-to-run noise.
* **Small regressions, reported honestly:**
  * desktop CLS on `/` 0.008 → 0.025 and on `/planes` 0.026 → 0.051 (both still well under the 0.1 "good" threshold);
  * desktop TBT on `/planes` 86 → 128 ms and on `/canales/espana` 78 → 93 ms;
  * homepage desktop LCP 0.60 → 0.70 s.

  The likely cause of the CLS rise is the reveal animation. Blocks below the fold are now hidden after hydration (with a `y: 30` offset) instead of being hidden from the start. This is a candidate for Phase 2 tuning (for example opacity only, no `y` offset), not a blocker.
* Real-user (field) Core Web Vitals will only show in GSC / CrUX about 28 days after deployment. No field improvement is claimed here.

**Build output (uncompressed JS, from `.next/app-build-manifest.json`):**

| Route | Total JS before → after | Route-only JS before → after |
|---|---|---|
| `/` | 810.2 KB → 537.6 KB | 446.8 KB → 174.3 KB |
| `/planes` | 522.6 KB → 530.3 KB | 159.2 KB → 166.9 KB |
| Article | 372.5 KB → 372.5 KB | 9.1 KB → 9.1 KB |
| `/canales/[slug]` | 359.2 KB → 359.2 KB | 9.1 KB → 9.1 KB |
| Font files | 25 → 12 | |

**Trade-off to note:** the homepage server HTML grew from 160 KB to 430 KB (gzip 26 KB → 50 KB). Pricing, the movie and partner sliders and the FAQ are now in the HTML instead of being rendered only after JavaScript loads. That is the point of PERF-03: the prices and FAQ are now crawlable and there is no layout shift. 107 of the 109 homepage images are `loading="lazy"`. The marquees duplicate their items, which is a Phase 2 item (PERF-04).

## 11. Sitemap

* **30 URLs**, 0 duplicates, all on the apex host, **all return 200** (each one fetched against the build).
* Contents:
  * 12 static pages, now including `/sobre-nosotros`, `/atencion-al-cliente` and the 4 legal pages;
  * 6 channel pages generated from `getAllCategorySlugs()`, now including `/canales/films-series`;
  * 12 blog posts.
* `lastmod` is set **only** on the 12 posts, from `updatedAt || publishedAt || date`. Static pages have no `lastmod` instead of the previous "build time", which Google learns to ignore.
* `robots.txt` → 200.
* **Owner action:** re-submit `https://mejoriptv.org/sitemap.xml` in GSC after deploying.

## 12. Blog fixes and image inventory

Technical changes only. **No article was rewritten, deleted, merged or SEO-optimised**; the article bodies in `lib/blog.ts` are untouched apart from the single price string (§5).

* **Locale:** hub and article template switched from Dutch to Spanish: metadata, hreflang, `og:locale`, schema `inLanguage`, breadcrumb names, date format (`es-ES`), interface strings.
* **Metadata:** full titles without truncation; Spanish fallback for unknown slugs; `og:modified_time` from `updatedAt`; invalid `@Mejor IPTV` Twitter handle removed.
* **Schema:** TechArticle → BlogPosting; author is the Organization (the byline is a team name, not a person; no invented `jobTitle`); publisher logo `logo.png`.
* **Homepage bundle:** article HTML no longer shipped (PERF-01).
* **Inline images:** `width`/`height` read from the actual files, `loading="lazy"` (except the first image), `decoding="async"`. `src`, `alt` and `class` unchanged. No images added or replaced.

**Image inventory (inline `<img>` in `lib/blog.ts`):** 48 tags referencing 28 distinct files in `public/img/blog/article-1 … article-7/`. **All 28 files exist** and return 200.
* 20 files are referenced twice: posts 8–12 reuse the images of articles 1–5, which is the remote fix for IMG-01.
* One reference has a double slash (`/img/blog//article-7/image-1.webp`). It works via a 308 redirect.
* Featured, cover and related images use `next/image`.
* Note for the owner: reused images mean several posts show identical pictures. Supplying unique images is an owner/content decision (no replacements were invented).

## 13. Build, lint and TypeScript results

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ 0 errors |
| `next build` (Next 15.5.19) | ✅ Compiled successfully; 35/35 static pages generated. The earlier local failure (EPERM symlink at the `standalone` trace copy on Windows) is gone because `output: 'standalone'` was removed (Vercel doesn't use it). |
| ESLint (`eslint app lib`) | 13 errors, 1 warning, **all pre-existing**. Linting the `f8eeaec` versions of the same files gives the same rules on the same code. Phase 1 introduced **0 new** lint problems and removed one (`set-state-in-effect` in `app/page.tsx`). Remaining: `react-hooks/set-state-in-effect` (AnimatedCounter, FloatingWhatsApp\*, Header, loading, GlobalServerMap), `react-hooks/static-components` (FloatingWhatsApp\*), `react/no-unescaped-entities` (3 pages), `no-img-element` (404). \*Protected file, not touched. |
| Hydration | Headless Chrome on `/`, `/planes`, `/preguntas-frecuentes`: **0 console errors, 0 page errors** |
| Reveal animation | Blocks visible in the server HTML; after scrolling to the pricing section all blocks reach opacity 1 (0 left hidden) |
| Accordions | `/planes`: 9 answers in the DOM, closed by default, open on click (`aria-expanded=true`). `/preguntas-frecuentes`: 23 closed + 1 open = 24 |
| Security headers | Present on `/` ✅ |
| Broken internal links | All 51 unique internal hrefs found on the 13 checked pages return 200; `/pakketten`, `/pricing`, `/contact` re-grepped: 0 left; all 30 sitemap URLs return 200 |

`eslint.ignoreDuringBuilds: true` is kept: the pre-existing errors would otherwise block Vercel builds. Fixing them touches protected `FloatingWhatsApp.tsx` → DEFERRED.

## 14. Remaining issues

| Issue | Status |
|---|---|
| Visible rating claims ("+10.000 Valoraciones", "4.9") on `/sobre-nosotros` and elsewhere, with no verifiable source (CONT-03) | NEEDS OWNER ACTION |
| Conflicting catalogue, uptime and review numbers across pages (CONT-03) | NEEDS OWNER ACTION / Phase 3 |
| Keyword stuffing, headings, `<strong>` inflation, long anchors (CONT-01, SEO-01…05) | DEFERRED (Phase 3) |
| Titles over 60 characters (META-02, copy) | DEFERRED (Phase 3) |
| H1 "Españala" on mobile (UI-01), spelling (UI-02), a11y items UI-03…UI-10 | DEFERRED (Phase 2) |
| Typography plugin inactive (TECH-02, UI-12) | DEFERRED (Phase 2): enabling it changes article appearance |
| Duplicate SVG flag IDs (TECH-12) | DEFERRED (Phase 2) |
| Marquee cost, reduced motion (PERF-04, UI-05) | DEFERRED (Phase 2) |
| Large source images `structer.webp` 616 KB / `profile.webp` 649 KB (PERF-06) | DEFERRED. Needs re-exported assets; no images were invented or modified |
| Channel page HTML size (PERF-08) | DEFERRED. Channel data is protected |
| CSP header | DEFERRED. Needs a test with GA and third-party scripts |
| Unused files and dependencies (TECH-03), duplicate ESLint config (TECH-04), AI-Studio leftovers (TECH-14) | DEFERRED. Separate clean-up commit |
| Homepage has two elements with `id="pricing-section"` (wrapper + section) | Pre-existing behaviour, harmless for anchors (the first one is used); DEFERRED |

## 15. Vercel and owner actions

**None of these have been done. Each one needs your decision.**

1. **Review, commit and deploy.** Review the diff, then commit on a branch, open a PR and merge to `main`. Vercel deploys automatically. Nothing has been committed or pushed.
2. **Vercel → Project → Settings → Domains:** set `www.mejoriptv.org` to **"Redirect to mejoriptv.org" (308)**. The code redirect already works, but Vercel's domain redirect happens at the edge in one hop, including for `http://www`, which currently takes 2 hops (RED-01). No other Vercel setting needs changing: `output: 'standalone'` was ignored by Vercel anyway.
3. **GSC after deploy:**
   * re-submit the sitemap;
   * use URL Inspection → "Request indexing" for `/`, `/planes`, `/soporte`, `/atencion-al-cliente`;
   * start "Validate fix" for the open Page Indexing, Structured Data and HTTPS/redirect reports (GSC-01);
   * run the Rich Results Test on `/planes`, one article and `/preguntas-frecuentes`.
4. **WhatsApp items (protected, so not changed). Decide whether to fix them:**
   * the Dutch prefilled messages in the article sidebar ("Hallo, ik wil graag…");
   * the malformed `live-support.netlify.app/<number>&text=` links (no `?`, so the message is probably lost) in articles, `/atencion-al-cliente` and `/opiniones`;
   * the plain `http://support-tv.online` links inside articles (SEC-04);
   * the different number in `app/opiniones/page.tsx` (TECH-08, SEC-07);
   * confirm the three relay hosts are yours (SEC-05).
5. **Ratings:** provide a verifiable source for "+10.000 valoraciones / 4.9", or approve removing or rewording the visible claims.
6. **Footer social links** (`href="#"` ×3): provide real profile URLs (they will also be added as `Organization.sameAs`) or approve removing the icons.
7. **Official telephone on visible pages:** currently it appears only in structured data. Decide whether it should also appear on the contact page or in the footer.
8. **Blog:**
   * post dates: all posts share a few dates; set real `publishedAt`/`updatedAt` when articles change;
   * posts 8–12 reuse images from posts 1–5; supply unique images if desired;
   * fix the double slash in `/img/blog//article-7/image-1.webp` (content edit).
9. **Backup stash:** after confirming the blog is complete in production, `stash@{0}` can be dropped manually. It was intentionally kept.

## 16. Deferred items

* **Phase 2 (UI / responsive):**
  * UI-01 to UI-10, UI-12;
  * TECH-02 (typography plugin), TECH-12 (SVG IDs);
  * PERF-04 (marquees, reduced motion), PERF-06 (image re-export), PERF-08, PERF-09, PERF-10, PERF-11;
  * TECH-17.
* **Phase 3 (content):**
  * CONT-01, CONT-03;
  * SEO-01 to SEO-05, SEO-07;
  * META-02 title lengths; META-03 keywords;
  * channel `pageTitle`/`metaDescription` fields (META-01 text part);
  * SEC-10 (brand names; legal review).
* **Technical clean-up (separate commit):**
  * TECH-03 unused files and dependencies;
  * TECH-04 ESLint configs and fixing the pre-existing lint errors, then removing `ignoreDuringBuilds`;
  * TECH-10, which is in protected `FloatingWhatsApp.tsx`;
  * TECH-13 remaining `suppressHydrationWarning`;
  * TECH-14 AI-Studio leftovers;
  * a CSP header;
  * the duplicate `pricing-section` id.
* **Protected and owner-only:** TECH-08, TECH-09, SEC-04, SEC-05, SEC-07 (WhatsApp destinations and messages).
