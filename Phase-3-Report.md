# Phase 3 Report: SEO, Blog Speed, Image Compression and Alignment

Site: mejoriptv.org (Spain, es-ES). Date: 2026-12-06.
Status: **all changes are uncommitted in the working tree.** Nothing was committed, pushed or deployed, and no Vercel settings were touched. `stash@{0}` is still in place.

---

## 1. Executive summary and Seobility readiness

Phase 3 removes the on-page problems that Seobility (and Google) flag most.

**Keyword stuffing.** Keyword density on the homepage fell from 3.4 % to 1.3 %, on /preguntas-frecuentes from 8.7 % to 0.7 %, on /politica-de-garantia from 6.4 % to 0.9 % and on /atencion-al-cliente from 7.8 % to 2.2 %.

**`<strong>` inflation.** The homepage went from 40 `<strong>` tags to 0. The legal pages, the FAQ, /planes and /instalacion are also at 0, except for 8 genuine labels on /politica-de-garantia.

**Duplicate and non-heading headings.** The homepage has 51 headings (was 57) and the channel pages 11–12 (was 24–37). No page has duplicate headings any more.

**Contradictory figures.** These now follow the owner-approved values everywhere (section 3).

**Structured data.** It is complete and valid:
- Every page has the site-wide Organization and WebSite nodes.
- Every indexable page has its own WebPage (or ContactPage/AboutPage) and a Spanish BreadcrumbList.
- /planes has a Product with 9 Offers, /preguntas-frecuentes a FAQPage (24 questions), and /soporte a Blog with 12 BlogPosting entries. Each article has its own BlogPosting.
- There are **0** AggregateRating and **0** Review nodes.
- There is no SearchAction.

**Blog.**
- Blog images are 31 % lighter per article on average.
- Every inline image carries width/height, `loading="lazy"` and `decoding="async"`.
- Dates are in Spanish and correct (a timezone bug that showed the day before has been fixed).
- Related articles are now chosen by topic.

**Language.** `<html lang="es-ES">`, `og:locale es_ES` and `hreflang es-ES` + `x-default` are set on all 30 indexable URLs. Each canonical points to the page itself and matches `og:url`.

**What the code can and cannot reach.** The code side is now in a state where a Seobility on-page score of 92 % or more is realistic. The remaining points depend on factors outside the codebase:

| Factor | Fixed in code | Depends on owner / external |
|---|---|---|
| Meta titles/descriptions | Unique on all pages; no double brand; no "…" | 12 blog titles are 64–96 characters (blog data; not rewritten, see section 8) |
| Content quality | De-stuffed text on 12 pages | /opiniones review texts (protected page) |
| Structure / headings / strong | Done | – |
| Structured data | Done, validated (0 JSON parse errors) | – |
| Links | All 51 internal link targets return 200; /canales/* now linked from the homepage | Backlinks and domain authority (Seobility "Links" module) |
| Server | Static prerender, Brotli, edge cache (unchanged) | **RED-01**: `www.mejoriptv.org` must 301-redirect to the apex domain in Vercel → Domains (not touched, by instruction) |

---

## 2. Files

### Created (Phase 3)
| File | Purpose |
|---|---|
| `app/components/PageSchema.tsx` | Small server component that emits WebPage plus an optional Spanish BreadcrumbList, linked to the site `#website` and `#organization` nodes |
| `Phase-3-Report.md` | This report |

### Deleted (unused; backups kept outside the repo)
| File | Proof it was unused |
|---|---|
| `app/components/GlobalServerMap.tsx` | No imports anywhere; it was also the source of one ESLint error |
| `hooks/use-mobile.ts` (the empty `hooks/` folder is gone too) | No imports |
| `lib/utils.ts` | No imports |

### Modified (Phase 3)
| Area | Files |
|---|---|
| Pages | `app/page.tsx`, `app/planes/page.tsx`, `app/instalacion/page.tsx`, `app/preguntas-frecuentes/page.tsx`, `app/atencion-al-cliente/page.tsx`, `app/sobre-nosotros/page.tsx`, `app/opiniones/page.tsx` (one label only), `app/not-found.tsx` |
| Legal | `app/politica-de-garantia/page.tsx`, `app/terminos-y-condiciones/page.tsx`, `app/politica-de-privacidad/page.tsx`, `app/politica-dmca/page.tsx` |
| Templates | `app/canales/[slug]/page.tsx` (template only), `app/soporte/page.tsx`, `app/soporte/[slug]/page.tsx` |
| Layouts | `app/layout.tsx` (`lang="es-ES"`), `app/planes/layout.tsx` (WebPage node) |
| Components | `Footer.tsx`, `PricingSection.tsx`, `FAQ.tsx`, `MovieSlider.tsx` (alt template), `FloatingWhatsApp.tsx` (one className, see section 4) |
| Shared | `lib/seo.ts` (USP text only; constants unchanged), `app/globals.css` (one keyframe for /instalacion) |
| Images | 61 WebP files in `public/img/blog/**` and `public/img/sliders/**`, re-encoded with the same paths and names |

### Explicitly left untouched
- `lib/channels.ts`, `lib/epg.ts`, `lib/canales-data.ts`: `git diff` is empty.
- `lib/pricing.ts`.
- All WhatsApp numbers, URLs, routing and prefilled messages, and the support e-mail links.
- `lib/blog.ts` article content (no articles rewritten).
- `package.json`.
- Brand colours and typography.
- `/opiniones` content, except for the review-count label that the owner approved.
- `/canales/kids` and `/soporte/instalar-ibo-player-pro-smart-tv-firestick`: their titles and core text are unchanged.
- `next.config.ts`.
- `public/img/profile.webp`, `og-image.jpg` and the other unused images.

---

## 3. Pricing and number alignment

### Prices
These equal `lib/pricing.ts` everywhere.

| | 1 device | 2 devices | 3 devices |
|---|---|---|---|
| 3 months | 29 € | 35 € | 45 € |
| 6 months | 39 € | 45 € | 59 € |
| 12 months | 59 € | 75 € | 99 € |

Verified in a browser on /planes and on the homepage: all 9 combinations show the right price and the right per-month value, and the WhatsApp message is correct (for example "…12 meses para 3 dispositivos por €99."). The Product schema has exactly 9 offers. A search of the rendered HTML for the old prices (19,99 / 24,99 / 34,99 / 49,99 / 69,99) finds 0 matches.

### Marketing figures (owner decisions, 2026-12-06)
| Figure | Before (conflicting) | Now |
|---|---|---|
| Customers | 25.000+, 20K+ | **20.000+ / 20K+** everywhere (counter, /planes, /sobre-nosotros, footer) |
| VOD catalogue | 50.000+, 60.000+, 120K | **120.000+** everywhere (homepage, PricingSection ×3, FAQ, /planes table, article sidebar, `lib/seo.ts` USPs) |
| Reviews | "1.280+ opiniones" on /opiniones | **"Basado en más de 10.000 valoraciones"**; `4.9` and `+10.000 valoraciones` remain visible; no rating schema |
| Uptime | 99.99 %, 99.9 % | **99.9 %** everywhere. Compact counters say "En línea" (the longer word "Disponibilidad" overflowed on 320–375 px phones); the badges say "99.9% de Disponibilidad" |
| Plan durations | "(1, 3, 6 o 12 meses)" | "(3, 6 o 12 meses)", matching the plans that exist |

**Speed figures (partly aligned).** Marketing text now says 15 Mbps for Full HD and 30 Mbps for 4K (FAQ dis-3, /instalacion, homepage). The legal pages still state 25/50 Mbps and 25 Mbps for 4K, and the FAQ device cards state 20/25/25 Mbps. I did not change these because they are contractual conditions; see section 8.

---

## 4. Protected items: confirmation

| Item | Check | Result |
|---|---|---|
| WhatsApp / support links in the HTML | Compared every `wa.me`, `whatsapp`, `support-tv`, `mailto:` and `tel:` href on 12 pages with the Phase 1 baseline snapshot | **0 differences** |
| WhatsApp messages built by JavaScript | Browser test: 36 message/host pairs (pricing combos, CTAs) compared with Phase 2 | **Identical** |
| WhatsApp code | `git diff` searched for `wa.me`, `support-tv`, `CONTACT.phone`, `encodeURIComponent` and message variables | Only two kinds of line match. One is an FAQ answer whose wording changed (it still shows the same number). The others are the Phase 1 schema `telephone` lines |
| Floating WhatsApp bubble | `FloatingWhatsApp.tsx` diff | **1 line**: `whitespace-nowrap` → `whitespace-normal break-words leading-snug`. Text, URL, number, timing and routing are unchanged |
| Dutch prefilled messages in the article template (`whatsappIboMsg`, `whatsappSubMsg`) | – | **Not touched**, because they are protected (see section 8) |
| Keyword constants used in WhatsApp messages and the mailto subject | `lib/seo.ts` | `FOCUS_KEYWORD`, `SECOND_FOCUS_KEYWORD`, `THIRD_FOCUS_KEYWORD` and `BRAND_NAME` are unchanged |
| Schema telephone | All 31 pages | `+34 933254558` |
| Channel/EPG/VOD data | `git diff lib/channels.ts lib/epg.ts lib/canales-data.ts` | Empty |
| Brand | `#CA1421`, `#FFC400`, `#111113`, Poppins | Unchanged; no colour edits |
| Git | `git stash list` | `stash@{0}: phase1-backup…` present; nothing committed |

---

## 5. Images and blog

### Image compression (same paths, same file names)
- Blog images were capped at 1600 px wide, WebP quality 80. Slider posters were capped at 600 px, quality 82.
- A file was replaced only if the result was at least 15 % smaller.
- `article-4/image-2.webp` was checked by eye: 1280 px, quality 75, 539 → 261 KB.
- Originals are backed up outside the repo, in the session scratchpad (`img-originals/`).

| | Before | After |
|---|---|---|
| 61 recompressed files | 14 572 KB | 5 357 KB (−63 %) |
| `public/` folder | 20 MB | 11 MB |
| Example: `article-2/image-1.webp` | 2943 px, 297 KB | 1600 px, 72 KB |
| Average blog image bytes per article (all `/img/blog` files a page references) | 924 KB | 640 KB (−31 %) |

Per article (KB): elegir-iptv 1309→857 · xtream-seguro 736→526 · ibo-player 779→451 · 4k-guia 1330→831 · mejor-precio 1484→987 · apps-firestick 575→453 · m3u-vs-xtream 613→438 · comparativa 766→615 · mejor-suscripcion 1070→670 · cortes-lag 641→491 · alta-calidad 958→737 · deportes-4k 827→624.

### Blog pages (`/soporte`, `/soporte/[slug]`)
- **Inline images:** all have width/height (read from the file, so resized files report correct dimensions), `loading="lazy"` and `decoding="async"`. The cover and card images use `next/image` with `fill`, sized by their container, so they cause no layout shift.
- **Dates:** `es-ES` format ("6 sept 2026") with `timeZone: 'UTC'`. Before this fix the build machine's timezone made `2026-09-06` render as "5 sept 2026".
- **Interface text:** "Premium Stream" → "Streaming Premium" on the hub and in the article sidebar; "60.000+ VOD" → "120.000+ VOD". No English or Dutch text remains on screen. The only Dutch left is inside the protected WhatsApp messages.
- **Locale:** `es-ES` / `es_ES`, hreflang `es-ES` + `x-default`, canonical to the page itself.
- **Schema:**
  - Each article has one BlogPosting in `es-ES` with Organization as author and dates.
  - The /soporte Blog node lists the 12 BlogPostings, and their `image` URLs are now absolute (they were relative before).
  - The OG image no longer declares a false 1200×630 size for article covers.
- **Related articles:** chosen by shared title and keyword terms, ignoring Spanish stop words, with list order as the tie-break. Examples:
  - Firestick apps → IBO Player installation.
  - M3U vs Xtream → Buying IPTV with Xtream Codes.
  - Cuts and lag → choosing a stable service.
- **Headings:** non-heading labels (author name, "Temas relacionados", related-card titles, the hub's promo banner) changed from `h4` to `p` with the same classes. On the hub, "Todas las guías" changed from h3 to h2 so the outline doesn't skip a level.

### Missing or reused images (none invented)
- **0 missing:** all 28 distinct blog image files referenced in `lib/blog.ts` exist.
- **Heavy reuse:** the 12 articles make 60 references to only 28 files. For example, `article-5/image-1`, `article-4/image-2` and the covers of articles 1–5 each appear 3 times, and articles 8–12 reuse images from articles 1–7. Adding original images for articles 8–12 would help image search and engagement (owner/editorial, section 8).

---

## 6. Schema, metadata, headings, `<strong>`, anchors, canonical and sitemap, by issue ID

| ID (Analyse.md) | Issue | Phase 3 fix | Verified |
|---|---|---|---|
| **CONT-01** | Keyword stuffing | Natural Spanish rewrite of the stuffed copy on the homepage (72 edits), FAQ (all 24 answers), /planes, /instalacion, /atencion-al-cliente, the 4 legal pages, the footer, PricingSection and /sobre-nosotros. The keyword is kept where it belongs: H1, key H2s, CTAs | Density table below |
| **SEO-01** | Too many and duplicate headings | Homepage comparison-table headers → div; duplicate "Deportes en Directo" → "Todo el Deporte"; footer column titles → p; channel-card names → p; /atencion trust badges → p; /instalacion FAQ uses `h3 > button` | 0 duplicate headings on all 31 pages |
| **SEO-02** | `<strong>` inflation | `<strong class="X">` → `<span class="font-bold X">`, so the bold look is unchanged | Homepage 40→0; legal 29→8 (garantía, real labels) and 0 on the others; channel pages 3→0 template keywords |
| **SEO-03** | Long anchors | Footer labels "Planes y Precios", "Guía de Instalación", "Blog y Tutoriales"; CTAs "Ver Planes y Precios" / "Ver Canales" | seoaudit anchor list |
| **SEO-04** | Weak links to `/canales/*` | Homepage category cards are now links to sport, espana, films-series, kids and internacional | 11 homepage links into /canales/* (was 6, footer only) |
| **SEO-06** | Image/alt issues | Decorative hero backgrounds use `alt=""`; descriptive alts elsewhere; MovieSlider alt "Título (Película)" instead of "… Película Mejor IPTV"; 404 background `alt=""` | Homepage alts containing "IPTV": 45 → 5 (the remaining ones are blog titles and the logo) |
| **SEO-08 / BLOG-01** | Wrong locale | `<html lang="es-ES">` (was `es`); es-ES dates with the UTC fix | 31/31 pages |
| **META-01** | Channel meta | Fixed the "Canales de Canales de…" grammar bug in descriptions and body text (`channelsPhrase` helper); titles unchanged | 6 channel pages |
| **META-02** | Titles and descriptions | New unique titles and descriptions for garantía, términos, privacidad and DMCA; términos description trimmed to 150 characters; no double brand suffix anywhere; no "…" | seoaudit |
| **SD-06/07** | WebPage per page, SearchAction | WebPage nodes added (via `PageSchema`) to the 4 legal pages and /planes, and to the channel template. Already present: home, /instalacion, /soporte, /opiniones (WebPage), /atencion (ContactPage), /sobre-nosotros (AboutPage). SearchAction stays removed | verify.py: every indexable page has a page node |
| **SD-08** | Article schema | BlogPosting per article; absolute image URLs in the Blog listing | 0 JSON parse errors |
| **SD-01/02** | Fake ratings | 0 AggregateRating, 0 Review across all 31 snapshots | grep |
| Breadcrumbs | Spanish BreadcrumbList | Added to the 4 legal pages and to /canales/*; existing on the others ("Inicio" → page) | verify.py |
| **CAN-01** | Canonical | Each of the 30 indexable URLs has a canonical to itself, equal to `og:url`; the 404 page is `noindex` with no canonical | verify.py |
| **SM-01** | Sitemap | 30 URLs, all returning 200; it matches the routes exactly (blog posts carry `lastmod`) | crawl |
| **CONT-03** | Conflicting numbers | Section 3 | grep and browser counters (20K+ / 20K+ / 120K+ / 99,9 %) |
| **PERF-04 / TECH-03** | framer-motion on /instalacion; dead files | /instalacion converted to IntersectionObserver plus CSS transitions, honouring reduced-motion; 3 dead files deleted | /instalacion first-load JS 166 kB → **127 kB** |
| **PERF-05** | Fonts | Poppins is already limited to 400/500/600/700 with `display: swap` (done in Phase 1). Usage check: 400 ×29, 500 ×70, 600 ×7, 700 ×196, so all 4 weights are used; nothing more to trim | grep |

Keyword density of "mejor iptv" (Phase 2 → Phase 3): home 3.4 → 1.3 % · FAQ 8.7 → 0.7 % · atención 7.8 → 2.2 % · garantía 6.4 → 0.9 % · /planes 3.2 → 1.5 % · /instalacion 3.3 → 1.1 % · /opiniones 3.4 → 3.3 % (protected).

---

## 7. Build, TypeScript, lint, link and route results

| Check | Result |
|---|---|
| `tsc --noEmit` | **Pass** (0 errors); `tsconfig.tsbuildinfo` removed afterwards |
| `next build` | **Pass**: 35/35 static pages |
| ESLint | **11 errors, 1 warning**, all present before this phase (Phase 2 had 12/1). The error in deleted `GlobalServerMap.tsx` is gone, and the new /instalacion hook passes lint |
| Routes | 30/30 sitemap URLs → 200; unknown URL → 404 with its own title "Página no encontrada \| Mejor IPTV" and `noindex` |
| Internal link crawl | 51 unique internal hrefs → all 200 |
| JSON-LD | 0 parse errors on 31 pages |
| Browser behaviour | Header, drawer and focus; FAQ accordions (6 / 9 / 24); counters 20K+ / 20K+ / 120K+ / 99,9 %; marquees running; reduced-motion mode; 0 console errors |
| Pricing browser test | 9/9 combinations correct on /planes and the homepage; WhatsApp messages identical to Phase 2 |
| Responsive | 9 routes × 7 widths (320–1920) = 63 views; 0 horizontal overflow; 0 text spilling out of its box (Phase 2 had spill on all 63, from the nowrap WhatsApp bubble) |
| First-load JS | Shared 102 kB (unchanged); /instalacion 127 kB (was 166 kB) |

---

## 8. Owner decisions and remaining external work

### Decisions needed (not changed because they are protected or editorial)
1. **Dutch WhatsApp messages in articles.**
   - `app/soporte/[slug]/page.tsx` builds the article-page WhatsApp messages in Dutch ("Hallo, ik wil graag …").
   - They are protected by your rules, so they are untouched.
   - **Recommend:** approve a Spanish wording with the same format.
2. **Blog titles over 60 characters (12/12).** They range from 64 to 96 characters, for example "Suscripción IPTV Deportes 4K: LaLiga, Premier League, Champions, F1 y UFC en Un Solo Pago (2026)". Three descriptions are 160–165 characters. Approve shorter `seoTitle` values per post (articles not rewritten).
3. **Blog cannibalisation (SEO-05).** Five posts target "mejor / suscripción IPTV". Consider merging or retargeting them.
4. **Short channel meta descriptions (72–91 characters).** They come from the template. I kept them, because changing the template also changes the /canales/kids description (high-performing page). Approve a longer description for the non-kids categories, or for all of them.
5. **Speed requirements in the legal text.**
   - Garantía says 25/50 Mbps; Términos says 25 Mbps for 4K.
   - Marketing and FAQ now say 15 Mbps for Full HD and 30 Mbps for 4K.
   - The FAQ device cards say 20/25/25 Mbps.
   - Choose one official set and I'll align all of them.
6. **/opiniones review texts** are still keyword-stuffed (density 3.3 %). The page is protected; approve a light de-stuffing of the review texts only.
7. **/sobre-nosotros** labels the customer figure "Familias Conectadas (20.000+)". Confirm the wording is acceptable.
8. **Phone inventory.** Schema uses `+34 933254558`. Visible FAQ and WhatsApp text use `CONSTANTS.CONTACT.phone`, as before. Confirm the visible numbers are intended.
9. **Brand contrast.** Some `#CA1421` text on `#111113` is below WCAG AA. Changing it needs your approval.
10. **Unused dependencies** (not removed; `package.json` untouched): framer-motion (no imports remain), motion, react-simple-maps, d3-geo, topojson-client, react-countup, react-svg-worldmap, @google/genai, swr, among others. Removing them is safe after a fresh install and build. Approve if wanted.
11. **Unused images** still in `public/img`: `structer.webp`, `background-2.webp`, `map.webp` and two unused `image-3` variants. Delete them, or keep them for future use.
12. **Original images for articles 8–12** (currently reused from articles 1–7).
13. **Optional:** GA loading strategy; AVIF (not forced, by instruction); enabling `@tailwindcss/typography` (not done, because it changes how articles look).

### External work (outside the code)
- **RED-01 (Vercel):** make `www.mejoriptv.org` → `https://mejoriptv.org` a 301 redirect. This drives Seobility's "Server" score.
- **Deploy from Git:** commit and deploy this working tree after your review (TECH-01).
- **Search Console:** after deploy, submit the sitemap, run URL Inspection on the priority URLs, and start "Validate fix" on the open issues.
- **Backlinks and authority:** the Seobility "Links" module and rankings depend on external links, which this work cannot affect.
- **Re-run Seobility** after deploy and the www redirect.

---

**Stopped here, as instructed.** Nothing has been committed, pushed or deployed. The next step needs your approval.
