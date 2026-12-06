# Final Verification Report — mejoriptv.org

Scope: verification and final readiness check of Phases 0–3 plus the `/soporte/[slug]` article refinements.
Date: 2026-12-06. Environment: local working tree, production build (`next build` + `next start`).
**No code was changed during this verification pass.** Nothing has been committed, pushed or deployed, and Vercel settings were not touched. `stash@{0}` is intact.

**Verdict: ready to commit and deploy.** No critical bugs or broken references were found. One pre-existing, intermittent mobile layout shift on `/canales/*` and three figure leftovers that sit in protected data or article text are listed for the owner (§6).

---

## 1. Build, types and lint

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **Pass.** 0 errors. |
| `npm run build` (`next build`, Next.js 15.5.19) | **Pass.** 35/35 pages generated (30 sitemap URLs, robots, sitemap, 404). The only output besides that is the routine "caniuse-lite is 6 months old" notice. |
| ESLint (`eslint .`) | 11 errors and 1 warning, **all pre-existing.** The Phase 2 baseline had 12/1; the difference is the error in the deleted, unused `GlobalServerMap.tsx`. There are **0 new findings.** The remaining items are React-compiler hints and unescaped quotes in `FloatingWhatsApp`, `Header`, `loading`, `opiniones`, `page` and `preguntas-frecuentes`. |
| Hydration and runtime errors | **0** console or page errors across 62 page loads (31 routes × 375 px and 1366 px). The only messages logged were the browser reporting the expected 404 on the test URL `/ruta-inexistente`. |

## 2. Pricing and number consistency

**Prices** match `lib/pricing.ts` everywhere they appear.

| | 1 device | 2 devices | 3 devices |
|---|---|---|---|
| 3 months | 29 € (9,67 €/mes) | 35 € (11,67 €/mes) | 45 € (15,00 €/mes) |
| 6 months | 39 € (6,50 €/mes) | 45 € (7,50 €/mes) | 59 € (9,83 €/mes) |
| 12 months | 59 € (4,92 €/mes) | 75 € (6,25 €/mes) | 99 € (8,25 €/mes) |
| Savings, 12 m vs 3 m | 49 % | 46 % | 45 % |

- **Browser:** all 9 combinations show the same price, per-month and savings values as the table above. I recomputed them independently and they match.
- **WhatsApp order messages:** the 36 message/host pairs are identical to the Phase 2 baseline.
- **Schema:** the `/planes` Product has exactly 9 Offers (29.00 / 35.00 / 45.00 / 39.00 / 45.00 / 59.00 / 59.00 / 75.00 / 99.00 EUR).
- **Old prices** (19,99 / 24,99 / 34,99 / 49,99 / 69,99): 0 matches in page text, meta tags or JSON-LD.

**Core figures** (owner-approved):

| Figure | Status |
|---|---|
| Customers | `20.000+` / `20K+` is used consistently: 34 + 5 mentions, plus 2 in JSON-LD and 3 in meta tags. No `25.000+` remains. |
| VOD | `120.000+` / `120K+` in 61 places. **Exceptions:** `/canales/films-series` shows "más de 60.000 películas" in visible text and in its schema description. That text comes from protected `lib/canales-data.ts` (§6). |
| Uptime | `99.9%` / `99,9%` in 27 places; no `99.99%` remains. |
| Trust claims | `4.9` and `+10.000 valoraciones` are visible as approved. **0 AggregateRating and 0 Review** nodes on all 31 pages. |
| Official phone | `+34 933254558` is the Organization `telephone` on all 31 pages (62 occurrences in JSON-LD). Visible and WhatsApp numbers are unchanged. |

## 3. Technical SEO and schema

All checks were automated over the 31 rendered pages (30 sitemap URLs plus the 404 page).

| Check | Result |
|---|---|
| `<html lang>` | `es-ES` on 31/31 pages. |
| `og:locale` | `es_ES` on 31/31 pages. |
| hreflang | `es-ES` and `x-default` both point to the page's own URL on 30/30 indexable pages. |
| Canonical | Points to the page itself and equals `og:url` on 30/30 pages. The 404 page is `noindex` with no canonical. |
| Robots | `index, follow` on 30/30 pages. `robots.txt` returns 200 and references the sitemap. |
| Sitemap | 30 URLs, 0 duplicates, all return 200 and match the built routes. |
| Internal links and assets | 76 unique internal `href`/`src` targets, **0 broken** (all 200). |
| Titles and descriptions | All unique (0 duplicates). No "…", no double brand. Titles are 25–65 characters and descriptions 70–165. |
| JSON-LD validity | **0 parse errors.** |
| Organization + WebSite | 31/31 pages. |
| Per-page node | 30/30 pages: WebPage ×15, ContactPage, AboutPage, FAQPage (24 Q&A), BlogPosting ×12. |
| BreadcrumbList | 29/29 non-home pages. Starts with "Inicio" and the last item is the page URL. |
| Product/Offer | `/planes` only, 9 Offers. |
| Blog | `/soporte` lists 12 BlogPostings with absolute image URLs. |
| SearchAction | None (removed). |
| Headings | 0 duplicate headings on any page. |

Content metrics against the Phase 2 baseline:

| Page | `<strong>` before → after | "mejor iptv" density before → after |
|---|---|---|
| Home | 40 → 0 | 3.4 % → 1.3 % |
| FAQ | 8 → 0 | 8.7 % → 0.7 % |
| Atención | 6 → 0 | 7.8 % → 2.2 % |
| Garantía | 29 → 8 | 6.4 % → 0.9 % |
| Planes | 9 → 0 | 3.2 % → 1.5 % |
| Instalación | 11 → 0 | 3.3 % → 1.1 % |
| Opiniones (protected) | 7 → 6 | 3.4 % → 3.3 % |

## 4. Blog and readability (`/soporte/[slug]`, 12 articles)

| Check | Result |
|---|---|
| `seoTitle` | Present on 12/12. Rendered titles are 50–60 characters, natural es-ES, no "…", no brand suffix. |
| `seoDescription` | Present on 11/12, rendered 140–152 characters. The IBO Player Pro article keeps its original 145-character description on purpose (high-performing page). |
| BlogPosting | Exactly 1 per article. `inLanguage es-ES`, `datePublished` and `dateModified`, author (support team) and publisher (the Organization, with logo and dimensions), absolute cover `ImageObject` with real width and height, `url` equal to the canonical. No ratings or reviews. |
| Stray `**` / `*` markers | **0** in the rendered text of all 12 articles (38 pairs are now shown as bold or italic). |
| "En este artículo" table of contents | 5 entries on each article, every entry has a matching heading. Clicking lands the heading 112 px from the top, below the 82 px fixed header, at both 375 px and 1366 px. |
| Inline images | 4/4 per article have width and height; all but the first (cover) are `loading="lazy"`; 0 broken images. |
| Dates | Displayed as es-ES ("6 sept 2026"). The UTC fix prevents the date showing one day early. |
| WhatsApp and support links | Identical to the Phase 1 baseline (12 pages) and the Phase 3 snapshot (31 pages). The Dutch prefilled messages in the article template are unchanged, as instructed. |

## 5. Responsive, speed and accessibility

**Responsive.** I tested 9 routes at 7 widths (320–1920 px), 63 views in total, plus the full 31-route sweep at 375 and 1366 px.
- 0 views scroll sideways.
- 0 views have text spilling out of its box. Phase 2 had spill in all 63 views, caused by the nowrap WhatsApp bubble.

**Motion.**
- Counters animate to 20K+ / 20K+ / 120K+ / 99,9 %, and the marquees run.
- With `prefers-reduced-motion`, there are 0 infinite animations and no hidden content on `/` and `/instalacion`, and the counters show their final values.
- FAQ accordions work: 6 on home, 9 on /planes, 24 on the FAQ page.

**Assets.**
- `public/` went from 20 MB to 11 MB.
- The 61 recompressed images went from 14.6 MB to 5.4 MB.
- An article page is about 31 % lighter on average.
- `/instalacion` first-load JS went from 166 kB to 127 kB (framer-motion removed).

**Lighthouse.** Median of 3 runs per route and form factor; "before" is the Phase 1 baseline, "after" is this build.

| Route | Mobile Perf | Mobile TBT (ms) | Mobile CLS | Desktop Perf | Page KB (mobile) |
|---|---|---|---|---|---|
| / | 71 → **77** | 2601 → **1052** | 0.150 → **0.000** | 98 → 99 | 659 → 610 |
| /planes | 76 → **79** | 1145 → 897 | 0.000 → 0.000 | 98 → 99 | 564 → 514 |
| /canales/espana | 73 → 67 ⚠ | 1420 → 759 | 0.000 → 0.296 ⚠ | 100 → 100 | 527 → 479 |
| /canales/kids | 75 → **80** | 1317 → 791 | 0.000 → 0.077 | 100 → 99 | 525 → 477 |
| /soporte | 80 → **86** | 801 → 541 | 0.000 → 0.017 | 99 → 100 | 1054 → 982 |
| Article (IBO) | 75 → 77 | 1239 → 1047 | 0.000 → 0.000 | 100 → 100 | 888 → **616** |
| /preguntas-frecuentes | 78 → 76 | 818 → 936 | 0.113 → 0.109 | 96 → 97 | 524 → 480 |
| /atencion-al-cliente | 81 → **89** | 812 → 426 | 0.007 → 0.011 | 100 → 100 | 531 → 483 |

Notes on the table:
- **JavaScript** fell by about 65 KB on every route (407 → 342 KB).
- **Accessibility** scores are 95–96 everywhere; `/soporte` went from 94 to 96.
- **⚠ `/canales/*` mobile layout shift** is intermittent and pre-existing. The Phase 1 baseline had the same 0.296 shift in 1 of 3 runs; this build had it in 2 of 3.
  - The cause: the two hero buttons move when the hero text re-wraps after the Poppins web font swaps in.
  - It was not fixed here because the fix touches font loading or the hero layout (§6).
- **Desktop homepage image bytes** rose (326 → 513 KB) because the third poster row ("series") now renders on the server and lazy-loads within the desktop viewport. LCP (0.70 → 0.66 s) and TBT (126 → 73 ms) still improved.

## 6. Remaining owner and post-deploy checklist

**Deploy**
1. **Commit and deploy from Git.**
   - The working tree has 99 modified files (61 of them images), 3 deleted unused files and 13 new files (`lib/pricing.ts`, `lib/content-images.ts`, `lib/article-format.ts`, `app/components/PageSchema.tsx`, `app/error.tsx`, the reports, among others).
   - Commit them, push, and let Vercel build from Git, so production equals `HEAD` (TECH-01).
2. **Vercel → Domains:** make `www.mejoriptv.org` redirect to `https://mejoriptv.org` (301/308). This drives Seobility's "Server" score (RED-01).

**After deploy**
3. **Google Search Console:**
   - Re-submit `https://mejoriptv.org/sitemap.xml`.
   - Run URL Inspection → "Request indexing" on `/`, `/planes`, `/soporte`, `/canales/*` and the top articles.
   - Start "Validate fix" on every open issue.
4. **Seobility:** run a fresh audit (after the www redirect). The code side targets an on-page score of 92 % or more; the backlinks and authority modules depend on external links and cannot be fixed in code.
5. **Spot-check on production:**
   - Rich Results Test on `/planes` (Product) and one article (BlogPosting).
   - One real WhatsApp order click.

**Optional editorial and owner calls (nothing was changed)**
6. **Dutch WhatsApp messages** on article pages ("Hallo, ik wil graag …"): translate to Spanish if you approve.
7. **`/canales/films-series` says "más de 60.000 películas"**, in visible text and in its schema description. It comes from protected `lib/canales-data.ts`. Approve "120.000+" there to finish the figure alignment.
8. **Article body examples** mention 50.000 in two places: "cifras absurdas de 50.000 canales" in *Cómo elegir…*, and "si tu lista contiene… 50.000 películas" in *M3U vs Xtream*. These are examples, not service claims; edit them only if you want full consistency.
9. **Speed wording:** the legal pages say 25/50 Mbps; marketing and the FAQ say 15 Mbps for Full HD and 30 Mbps for 4K. Pick one official set.
10. **Blog editorial:**
    - The visible H1s are still long; the search titles are already fixed.
    - Five posts compete for the same "mejor / suscripción IPTV" searches.
    - Articles 8–12 reuse images from articles 1–7.
    - All 12 posts share the date 2026-09-06; set real dates if they differ.
11. **`/canales/*` mobile layout shift (§5):** reserve height for the hero description, or preload the Poppins weights used above the fold. This is a small layout change and needs your approval.
12. **Other items:**
    - The remaining pre-existing lint findings.
    - Unused npm dependencies (framer-motion, react-simple-maps, d3-geo, among others).
    - Unused images in `public/img`.
    - `/opiniones` review texts are still keyword-heavy (protected page).
    - `#CA1421` text contrast on dark backgrounds (brand colour; needs your approval).

---

**Protected items confirmed untouched:**
- `lib/channels.ts`, `lib/epg.ts` and `lib/canales-data.ts`: `git diff` is empty.
- WhatsApp numbers, URLs, routing and prefilled messages: 0 changed lines in `git diff HEAD`, and the HTML and browser link comparisons are identical.
- Brand colours and fonts.
- `stash@{0}` (`phase1-backup`).
- No commit, push, deploy or Vercel change was made.
