# Phase 2 Report: Performance, Responsive Design and Accessibility

**Site:** https://mejoriptv.org (market: Spain, language: es-ES)
**Date:** 2026-12-05
**Starting point:** the Phase 1 working tree. It is still uncommitted, on top of `f8eeaec`.
**Status:** done in the local working tree only. **Nothing has been committed, pushed or deployed.** Vercel settings have not been changed. The Git stash `stash@{0}` ("phase1-backup: local lib/blog.ts") is still there. No reset, clean, forced checkout or discard was used.

Status labels used: **FIXED**, **VERIFIED**, **NEEDS OWNER APPROVAL**, **DEFERRED (Phase 3)**, **NOT CHANGED — PROTECTED**.

---

## 1. Executive summary

* **Less JavaScript.** framer-motion is no longer used on the homepage, `/planes`, the shared components or `/atencion-al-cliente`. It is replaced by CSS animations and one small IntersectionObserver helper.
  * Homepage route JS: 174 KB → 42 KB (uncompressed).
  * `/planes`: 167 KB → 29 KB.
  * `/atencion-al-cliente`: 159 KB → 33 KB.
  * Shared layout JS: 437 KB → 401 KB. The footer is now rendered on the server, so the channel list no longer ships to the browser in its code.
* **Less main-thread work in the lab** (Lighthouse mobile, median of 3 runs):
  * Total Blocking Time on the homepage: 2,601 ms → 1,364 ms.
  * Homepage layout shift (CLS): 0.150 → 0.000.
  * Performance score went up on 6 of 8 tested routes. See §4 for the 2 routes where it did not.
* **The animations look the same.** Fade-ins, staggering, number counters and logo/poster sliders keep the same timing and easing. Users whose system asks for reduced motion now get no animations and no hidden content.
* **Responsive.** The tested routes have no horizontal overflow at 320, 375, 414, 768, 1024, 1366 and 1920 px (9 routes × 7 widths). Clipped CTA buttons, the tablet header, the flag bars, the pricing toggle and the channel-page buttons are fixed.
* **Accessibility.**
  * Skip link.
  * Mobile menu focus handling: focus moves in, stays in, Escape closes and focus returns to the button.
  * Accessible FAQ disclosures.
  * Labels for the search field and filters.
  * Two contrast fixes.
  * Unique SVG IDs: the flag icons no longer share duplicate `id`s.
* **Footer share icons.** They no longer point to `#`. They open the device share sheet or copy `https://mejoriptv.org`, with a Spanish confirmation message. The icons and design are unchanged.
* **Social preview image.** It now uses a 1200×630 JPEG (121 KB) instead of the 616 KB webp (5824×3264).
* **Protected areas untouched.**
  * WhatsApp numbers, links, routing and prefilled messages are untouched. The WhatsApp links in the generated HTML are identical to the Phase 1 baseline on all 12 snapshot pages (0 differences).
  * Channel/EPG data files have no diff.
  * Prices, trust claims (4.9, +10.000 valoraciones), structured data, canonicals and the sitemap are unchanged from Phase 1.

> All performance figures in this report are **local lab data** (Lighthouse, simulated throttling, local production server). They show the direction of change. They are **not** real-user Core Web Vitals. Field data in Search Console/CrUX will only show an effect weeks after a deployment.

---

## 2. Files changed

### New files

| File | Purpose |
|---|---|
| `app/components/FooterShare.tsx` | Client component for the footer share icons (Web Share API, with copy-link as the fallback) |
| `app/planes/FAQItem.tsx` | Small client component for the `/planes` FAQ accordion, so the rest of `/planes` can render on the server |
| `public/img/og-image.jpg` | 1200×630 social preview image (crop of `structer.webp`, 121 KB) |

### Modified in Phase 2

| File | Area |
|---|---|
| `app/globals.css` | Slider (marquee) animation, scroll-reveal CSS, reduced-motion rules |
| `app/components/AnimatedSection.tsx` | Rewritten without framer-motion |
| `app/components/AnimatedCounter.tsx` | Rewritten without framer-motion |
| `app/components/MovieSlider.tsx` | CSS slider; framer-motion removed; contrast |
| `app/components/PartnerSlider.tsx` | CSS slider; framer-motion removed |
| `app/components/Footer.tsx` | Server component; share icons; flag IDs; flag bar wraps |
| `app/components/TargetCountries.tsx` | Server component; flag IDs |
| `app/components/FAQ.tsx` | Accessible disclosure structure |
| `app/components/Header.tsx` | Mobile menu keyboard/focus; tablet spacing; logo alt text |
| `app/components/PricingSection.tsx` | Device toggle fits at 320 px. Classes only; WhatsApp code untouched. |
| `app/layout.tsx` | Skip link, `<main id="contenido">`, social image |
| `app/page.tsx` | H1 spacing, Spanish text fix, duplicate `id`, contrast, CTA wrapping, social image |
| `app/planes/page.tsx` | Server component; duplicate `id` removed |
| `app/preguntas-frecuentes/page.tsx` | Search/filter/accordion labels and ARIA |
| `app/canales/[slug]/page.tsx` | **Template only.** Flag bar, CTA layout, related-category labels, flag IDs, social image. Channel data is not touched. |
| `app/soporte/page.tsx` | Spanish label, flag IDs, social image |
| `app/soporte/[slug]/page.tsx` | Two English labels translated |
| `app/atencion-al-cliente/page.tsx`, `app/instalacion/page.tsx`, `app/opiniones/page.tsx`, `app/sobre-nosotros/page.tsx`, `app/preguntas-frecuentes/page.tsx` | Flag SVG IDs made unique |
| `app/instalacion/layout.tsx`, `app/opiniones/layout.tsx`, `app/planes/layout.tsx`, `app/preguntas-frecuentes/layout.tsx`, `app/sobre-nosotros/layout.tsx`, `lib/seo.ts` | Social image path only (`/img/structer.webp` → `/img/og-image.jpg`) |
| `lib/blog.ts` | One broken image path: `/img/blog//article-7/image-1.webp` → `/img/blog/article-7/image-1.webp`. No article text was changed. |

### Explicitly NOT changed (verified with `git diff`)

* `lib/channels.ts`, `lib/epg.ts`, `lib/canales-data.ts`: empty diff.
* `app/components/FloatingWhatsApp.tsx`: no Phase 2 change.
* `app/components/ShareButtons.tsx`: empty diff against `HEAD`. A wording change was tried and **reverted**, because it changed the prefilled text of the WhatsApp share link (see §12).
* `public/img/structer.webp` and `public/img/profile.webp`: unchanged files.
* `next.config.ts`, `package.json`: no Phase 2 change.

---

## 3. Exact changes

### 3.1 Animations without framer-motion

* **Scroll reveal** (`AnimatedSection.tsx` and `globals.css`).
  * Content is rendered **visible** in the server HTML.
  * After the page loads, only blocks that are still **below the visible screen** are hidden. They fade or slide in when scrolled into view.
  * Timing is the same as before: 0.7 s per block, 0.6 s per item, items staggered 0.15 s apart, same easing curve and 30 px slide.
  * After a block's animation finishes, the helper attribute is removed, so the existing hover transitions work again.
  * The hero and anything else already on screen is never hidden or re-animated. This is what removed the homepage layout shift.
* **Counters** (`AnimatedCounter.tsx`).
  * The final value (5K+, 20K+, 60K+, 99,9 %) is in the HTML.
  * Counters below the fold count up from 0 when scrolled into view (same 2 s ease-out).
  * The count-up writes directly to the text instead of re-rendering React 60 times a second.
* **Sliders** (`MovieSlider.tsx`, `PartnerSlider.tsx`).
  * They are now a CSS `@keyframes` animation that moves a doubled track by −50 %. The loop is seamless, and the speeds (40 s, 48 s, 54 s, 60 s) and directions are the same.
  * The animation runs on the compositor and needs no JavaScript per frame.
  * The posters still link to `#pricing-section`, but are taken out of the Tab order (`tabIndex=-1`) and the slider region has a Spanish label, so keyboard users don't tab through about 90 duplicated posters.
* **Reduced motion.** `prefers-reduced-motion: reduce` turns off the sliders, the reveals and the counters, and makes CSS transitions instant. Smooth scrolling is only enabled when reduced motion is not requested.

### 3.2 Server instead of client rendering

* `Footer.tsx` and `TargetCountries.tsx` are now server components. Only the three share buttons (`FooterShare.tsx`) remain interactive.
* `app/planes/page.tsx` is a server component. The pricing section and the FAQ accordion (`FAQItem.tsx`) remain interactive islands. The prices and the FAQ answers are still in the initial HTML.
* The sliders stay client components on purpose. Rendering about 90 posters on the server added about 180 KB of HTML per page (they would be serialized twice), so this option was rejected.

### 3.3 Layout and responsive fixes

| ID | Location | Change |
|---|---|---|
| UI-01 | Homepage H1 | A space was missing between "MEJOR IPTV ESPAÑA" and the next line on mobile. Fixed with `{' '}` before the line break. |
| UI-02 | Homepage | "entretenimiento premium sin límites" (Spanish text fix) |
| UI (CTA) | Homepage hero and final CTA | Buttons may wrap on phones (`sm:whitespace-nowrap`), with smaller padding/letter spacing below 640 px. They were clipped at 320/375 px. |
| UI (header) | Desktop menu at 768–1023 px | Tighter gaps and letter spacing, and the CTA cannot wrap. The menu was wrapping onto two lines at tablet width. |
| UI (footer) | Footer flag bar | Wraps onto several lines on narrow screens instead of overflowing |
| UI (pricing) | Device toggle "1 / 2 / 3 dispositivos" | Smaller padding/font below 360 px, so the labels are no longer clipped at 320 px. Colours and behaviour are unchanged. |
| UI (canales) | Channel page hero | Flag bar wraps; the two CTA buttons stack on phones and are full width; related-category names wrap instead of being cut off with "…" |
| Duplicate ID | Homepage and `/planes` | `id="pricing-section"` existed twice on the same page. The duplicate on the wrapper was removed, so the anchor and the poster links target the pricing section itself. |
| TECH-12 | All pages with flag icons | Every flag SVG used fixed `clipPath` IDs (`f-es`, …), so pages had duplicate IDs. Each flag now uses React `useId()`. Verified: 0 duplicate IDs on all tested pages. |

### 3.4 Social preview image

All `openGraph`/Twitter image references point to `/img/og-image.jpg`. The size (1200×630) and alt text are unchanged.

---

## 4. Performance before/after (lab data)

**Method:**
* Lighthouse 13.7.0.
* Local `next start` production server.
* Simulated throttling, default mobile (Moto G Power) and desktop presets.
* **Median of 3 runs** per route and device, for both before and after. The same machine and conditions were used for both.
* "Before" is the Phase 1 tree.
* The "after" runs used Chrome's `--force-prefers-no-reduced-motion`. This machine's Windows animation setting makes Chrome report reduced motion. The old code ignored that setting, but the new code honours it, so the flag was needed to compare the animated version fairly.

### Mobile

| Route | Perf | LCP s | FCP s | TBT ms | CLS | SI s | Total KB | JS KB | HTML KB | Img KB | A11y |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 71 → **75** | 1.26 → 1.24 | 1.26 → 1.24 | 2601 → **1364** | 0.150 → **0.000** | 2.80 → **2.04** | 659 → 649 | 407 → 381 | 50 → 53 | 131 → 131 | 96 → 96 |
| /planes | 76 → 75 | 2.00 → 1.91 | 1.11 → 1.08 | 1145 → 1339 | 0.000 → 0.000 | 1.78 → 1.71 | 564 → 553 | 407 → 381 | 23 → 31 | 49 → 49 | 96 → 96 |
| /canales/espana | 73 → **77** | 1.09 → 1.09 | 1.09 → 1.09 | 1420 → **904** | 0.000 → 0.000 | 1.60 → 1.31 | 527 → 518 | 412 → 386 | 25 → 27 | 8 → 8 | 96 → 96 |
| /canales/kids | 75 → 76 | 1.11 → 1.08 | 1.11 → 1.08 | 1317 → 1020 | 0.000 → 0.077 | 1.62 → 1.29 | 525 → 516 | 412 → 386 | 23 → 24 | 8 → 8 | 96 → 96 |
| /soporte | 80 → **84** | 1.76 → 1.76 | 1.08 → 1.09 | 801 → 637 | 0.000 → 0.017 | 1.40 → 1.27 | 1054 → 1046 | 412 → 386 | 22 → 24 | 533 → 533 | 94 → 94 |
| article (IBO Player) | 75 → 77 | 1.61 → 1.61 | 1.08 → 1.08 | 1239 → 1110 | 0.000 → 0.000 | 1.69 → 1.70 | 888 → 880 | 412 → 386 | 31 → 33 | 355 → 355 | 95 → 95 |
| /preguntas-frecuentes | 78 → **81** | 1.08 → 1.08 | 1.08 → 1.08 | 818 → 632 | 0.113 → 0.113 | 1.15 → 1.28 | 524 → 519 | 415 → 392 | 19 → 21 | 8 → 8 | 96 → 96 |
| /atencion-al-cliente | 81 → 77 | 1.08 → 1.09 | 1.08 → 1.09 | 812 → 1131 | 0.007 → 0.000 | 1.20 → 1.49 | 531 → 523 | 415 → 390 | 15 → 17 | 19 → 19 | 96 → 96 |

### Desktop

| Route | Perf | LCP s | FCP s | TBT ms | CLS | SI s | Total KB | JS KB | HTML KB | Img KB | A11y |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 98 → 99 | 0.70 → 0.70 | 0.46 → 0.45 | 126 → 100 | 0.025 → 0.025 | 1.03 → 0.90 | 854 → 844 | 407 → 381 | 50 → 53 | 326 → 326 | 96 → 96 |
| /planes | 98 → 98 | 0.70 → 0.62 | 0.39 → 0.34 | 107 → 114 | 0.051 → 0.051 | 0.91 → 0.81 | 644 → 633 | 407 → 381 | 23 → 31 | 129 → 129 | 96 → 96 |
| /canales/espana | 100 → 100 | 0.34 → 0.33 | 0.34 → 0.33 | 81 → 42 | 0.013 → 0.013 | 0.52 → 0.51 | 524 → 515 | 412 → 386 | 25 → 27 | 5 → 5 | 96 → 96 |
| /canales/kids | 100 → 100 | 0.38 → 0.31 | 0.38 → 0.31 | 39 → 50 | 0.008 → 0.008 | 0.58 → 0.48 | 528 → 519 | 412 → 386 | 23 → 24 | 12 → 12 | 96 → 96 |
| /soporte | 99 → 100 | 0.61 → 0.60 | 0.34 → 0.31 | 65 → 16 | 0.021 → 0.021 | 0.60 → 0.61 | 961 → 854 | 412 → 386 | 22 → 24 | 440 → 342 | 94 → 94 |
| article (IBO Player) | 100 → 100 | 0.41 → 0.43 | 0.37 → 0.36 | 82 → 52 | 0.008 → 0.008 | 0.79 → 0.71 | 921 → 916 | 412 → 386 | 31 → 33 | 357 → 357 | 95 → 95 |
| /preguntas-frecuentes | 96 → 96 | 0.36 → 0.32 | 0.36 → 0.32 | 86 → 89 | 0.114 → 0.114 | 0.62 → 0.48 | 521 → 516 | 415 → 392 | 19 → 21 | 5 → 5 | 96 → 96 |
| /atencion-al-cliente | 100 → 100 | 0.31 → 0.36 | 0.31 → 0.36 | 50 → 35 | 0.008 → 0.008 | 0.43 → 0.52 | 524 → 516 | 415 → 390 | 15 → 17 | 12 → 12 | 96 → 96 |

KB values are compressed transfer sizes. HTML is gzipped.

### Reading the numbers honestly

* **Clear gains** where framer-motion did the most work: the homepage (TBT −47 %, CLS gone, Speed Index −27 %), the channel pages, `/soporte` and the FAQ page.
* **`/atencion-al-cliente` (81 → 77) and `/planes` (76 → 75) on mobile.** These pages now ship *less* JavaScript (−25 KB). Their TBT varies a lot from run to run in the lab:
  * `/atencion-al-cliente` before: 812 / 1059 / 665 ms; after: 1131 / 1136 / 647 ms.
  * `/planes` before: 1487 / 1145 / 916 ms; after: 1390 / 1094 / 1339 ms.

  The before and after ranges overlap. This is treated as measurement noise, not a regression. It should be confirmed with field data after deployment.
* **`/canales/kids` mobile CLS 0.000 → 0.077** (2 of 3 runs). The shift is the web font swapping in and re-flowing the hero text above the CTA buttons. Because the buttons now stack full width on phones (to fix their overflow), the moving box is bigger, so the score is higher. 0.077 is still below Google's 0.1 "good" threshold. The root cause is the font loading strategy (see §14).
* **`/soporte` desktop images 440 → 342 KB.** This is **not** an image optimization. One lazy-loaded card image (`article-4/image-2`, 83 KB) was not requested during the "after" runs because it was further below the fold. Not counted as a gain.
* **HTML is slightly larger (+1 to +3 KB gzipped, `/planes` +8 KB).** The server-rendered footer, and on `/planes` the server-rendered page, are now part of the HTML and the React payload instead of the JavaScript bundles. The JavaScript savings are larger than this cost, and JavaScript is the more expensive resource to process.

---

## 5. Mobile/desktop results

### Responsive check

Run with the final build: 9 routes × 7 widths, using a headless Chrome script that measures page width, offending elements, clipped text and tap targets.

* **Routes:** `/`, `/planes`, `/canales/espana`, `/canales/kids`, `/soporte`, the IBO article, `/preguntas-frecuentes`, `/atencion-al-cliente`, `/opiniones`.
* **Widths:** 320 (small phone), 375/414 (phones), 768 (tablet portrait), 1024 (tablet landscape / small laptop), 1366 (laptop), 1920 (desktop).

| Check | Result |
|---|---|
| Horizontal page overflow | **0 of 63** combinations |
| Console/page errors | **0** |
| Clipped text, homepage at 320 px | 5 elements → 2. The 2 left are pre-existing intentional ellipses in the "Target countries" channel lists, plus decorative background shapes. |
| Pricing toggle at 320 px | No longer clipped |
| Small tap targets | The footer text links (20 px tall with 12 px spacing, which passes the WCAG 2.2 spacing exception) and the visually hidden skip link. No interactive control is below the minimum without enough spacing. |

### Mobile navigation (final build)

| Check | Result |
|---|---|
| Open menu | `aria-expanded="true"`, focus moves to the first link ("Inicio") |
| Tab / Shift+Tab | Focus stays inside the menu and the close button |
| Escape | Closes the menu, focus returns to the menu button |
| Tapping a link | Navigates (e.g. to `/planes`) and closes the menu |

### Pricing (final build)

All **9 combinations** (3 durations × 3 device counts) were checked on `/` and `/planes`.
* Prices, monthly prices and savings badges match the approved table.
* All **18 WhatsApp order messages** keep the original format and destination, for example:
  `Hola, buenas. Me interesa la suscripción de 3 meses para 1 dispositivo por €29.` → `https://live-support.netlify.app/?text=…`
* No old prices remain in any of the 12 HTML snapshots.

---

## 6. Image optimization

| Item | Before | After | Status |
|---|---|---|---|
| Social preview (`og:image` / Twitter) | `/img/structer.webp`, 5824×3264, 616 KB. Unsuitable for social cards (too large, unusual ratio). | `/img/og-image.jpg`, 1200×630, 121 KB, progressive JPEG, centre crop of the same artwork | **FIXED.** Original file kept. |
| Article 7 inline image | Path with a double slash (`/img/blog//article-7/…`) | Correct path. Returns 200. | **FIXED** |
| Movie slider posters | Each poster had a React error fallback and state | Plain `next/image` with lazy loading and fixed 192×288 size. All 46 poster files exist (verified). | **FIXED** (less JS, same images) |
| `profile.webp` (649 KB) | Used only by `FloatingWhatsApp.tsx`, through `next/image` at 40 px. Visitors already receive a resized version of a few KB, not the 649 KB file. | Unchanged | **NOT CHANGED — PROTECTED** (WhatsApp component). Resizing the source file would only save repository space. |
| `structer.webp` (616 KB) | No longer referenced by metadata. Still on disk. | Unchanged | Kept; removing assets is not in scope |
| AVIF output | Not enabled | Not enabled | **NEEDS OWNER APPROVAL** (§14) |

**Internal link and asset check (final build).** 113 unique internal URLs from the 12 snapshot pages returned **200**. That covers pages, static images, scripts, CSS, and a sample of optimized images at 640 px.

---

## 7. JS/CSS changes

### JavaScript (uncompressed size from the build manifest)

| Route | Total JS before | Total JS after | Route-only before | Route-only after |
|---|---|---|---|---|
| `/` | 537.6 KB | **405.8 KB** | 174.3 KB | **42.5 KB** |
| `/planes` | 530.3 KB | **392.1 KB** | 166.9 KB | **28.9 KB** |
| `/atencion-al-cliente` | 518.8 KB | **393.1 KB** | 159.1 KB | **33.4 KB** |
| `/preguntas-frecuentes` | 386.5 KB | 386.8 KB | 36.4 KB | 36.8 KB |
| `/canales/[slug]` | 359.2 KB | 359.1 KB | 9.1 KB | 9.1 KB |
| `/soporte/[slug]` | 372.5 KB | 372.4 KB | 9.1 KB | 9.1 KB |
| Shared layout | 437.0 KB | **400.8 KB** | — | — |

* framer-motion is still a dependency. Only `/instalacion` uses it (166 KB first-load JS according to Next.js). Converting that page is listed in §14.
* Header scroll listener is now `passive`.

### CSS

* CSS grew from 106.4 KB to 110.3 KB uncompressed. That is +3.9 KB for the slider keyframes, reveal rules, reduced-motion rules and new responsive utility classes, and about 1 KB compressed.
* Typography plugin: **not enabled**. The articles use about 1,178 inline `class` attributes. Turning the plugin on would change how every blog article looks, so it was left off (UI-12, see §14).

### Fonts

* Not changed: Poppins 400/500/600/700 through `next/font`, 12 font files, `display: swap`.
* The desktop CLS on `/` (0.025) and `/planes` (0.051) comes from this font swap. It is the same as before Phase 2.

---

## 8. Accessibility fixes

| Fix | Where |
|---|---|
| "Saltar al contenido principal" skip link, plus a `<main id="contenido">` target | All pages (`app/layout.tsx`) |
| Mobile menu focus. Before: focus stayed behind the open menu and Escape did nothing. Now: focus moves in, Tab stays inside, Escape closes, focus returns to the button. `aria-controls`, and `aria-modal` while open. | Header |
| Header logo alt text: "Logotipo de Mejor IPTV" | Header |
| FAQ disclosures | Homepage (6) and `/planes` (9): each question is an `h3 > button` with `aria-expanded`/`aria-controls`, and the answer is a labelled region. `/preguntas-frecuentes` (24): buttons have `aria-controls` and panel IDs. |
| Search field: `type="search"` and `aria-label="Buscar en las preguntas frecuentes"` | `/preguntas-frecuentes` |
| Category filter buttons: `aria-pressed` | `/preguntas-frecuentes` |
| Share buttons are real buttons with Spanish `aria-label`s, plus a `role="status"` live message | Footer |
| Movie slider: Spanish region label, posters removed from the Tab order (about 90 duplicate stops) | Homepage |
| Contrast: "VOD Ilimitado" `#d8a800` → `#8f6e00` on white | Movie slider |
| Contrast: comparison-table text `text-white/30`/`/40` → `/50` | Homepage |
| Unique SVG IDs (flag `clipPath`s) | All pages with flags |
| Reduced motion fully respected | Global |

* **Lighthouse accessibility scores are unchanged (94–96).** The failures that remain are **brand-colour contrast** combinations, which need the owner's approval (§14):
  * yellow `#FFC400` on red `#CA1421`: 3.61:1;
  * red `#CA1421` text on the dark background: 3.06–3.26:1;
  * 90 % white on red: 4.33:1.
* A score is not a complete accessibility audit. The keyboard and screen-reader improvements above don't show up in it.

---

## 9. Spanish UI corrections

| Location | Before | After |
|---|---|---|
| `/soporte` featured badge | "Must Read" | "Lectura recomendada" |
| Article sidebar (`/soporte/[slug]`) | "99.9% Server Uptime" | "99.9% de disponibilidad del servidor" |
| Article sidebar (`/soporte/[slug]`) | "24/7 WhatsApp Support" | "Soporte 24/7 por WhatsApp". Visible label only; the link is unchanged. |
| Homepage H1 (mobile) | "MEJOR IPTV ESPAÑALA MEJOR…" (missing space) | "MEJOR IPTV ESPAÑA LA MEJOR…" |
| Homepage | Fixed wording, "entretenimiento premium sin límites" (UI-02) | — |
| `/planes` FAQ marker | "Q." | "P." (pregunta) |
| New UI strings | — | Share and copy feedback, skip link, ARIA labels. All in es-ES. |

* **Left alone on purpose:**
  * WhatsApp messages and support links (protected).
  * Blog article text (not to be rewritten).
  * Brand/marketing jargon used as product terms ("Anti-Freeze", "Uptime", "Streaming"). This is listed for Phase 3 (§13).
* No Dutch UI text was found in the tested pages (the metadata check found 0 Dutch markers).

---

## 10. Share verification

Tested on the final build in headless Chrome:

| Scenario | Result |
|---|---|
| `href="#"` links left in any snapshot page | **0** |
| Buttons and labels | 3 buttons: "Compartir la web en X (Twitter)", "…en Instagram", "…en Facebook". Same icons, sizes, colours and hover styles. |
| Browser **with** Web Share API | `navigator.share({ title: "Mejor IPTV", url: "https://mejoriptv.org" })` is called. No message is shown, because the system share sheet is the feedback. |
| User cancels the share sheet | Nothing happens. No error, no message. |
| Browser **without** Web Share API | The canonical URL `https://mejoriptv.org` is copied. The clipboard was read back and matched. The message "¡Enlace de la web copiado al portapapeles!" appears below the icons and is announced to screen readers. |
| Copying fails | The message "No se pudo copiar. Comparte este enlace: https://mejoriptv.org" is shown |
| Social profiles | None invented. `Organization.sameAs` is unchanged. |
| Console errors | 0 |

---

## 11. Build/TS results

All results below are on the final tree, after all Phase 2 changes.

| Check | Result |
|---|---|
| `tsc --noEmit` | **Exit 0**, no errors |
| `next build` | **Exit 0**. 35 static pages generated, type check passed. |
| ESLint | 12 errors, 1 warning. **All pre-existing.** Phase 1 ended with 14 errors. Phase 2 removed 2 of them, including the old AnimatedCounter hook error, both by rewriting the components involved, and added none. They are in `FloatingWhatsApp.tsx` (3, protected), `GlobalServerMap.tsx` (unused file), `Header.tsx:88` (the menu closes when the route changes), `loading.tsx`, and unescaped quotes in page text on `/opiniones`, `/`, `/preguntas-frecuentes`. ESLint does not block builds (`ignoreDuringBuilds`, unchanged). |
| Hydration/console errors | 0 on all tested routes (functional, pricing and responsive tests) |
| Metadata | Titles, canonicals, `og:url`, `og:locale=es_ES`, `hreflang` (es-ES, x-default) and robots are unchanged on all 12 snapshot pages |
| Structured data | Unchanged from Phase 1: Organization (`telephone` +34 933254558), WebSite, Product on `/planes` (9 offers), FAQPage (24 questions), Blog (12 posts), BreadcrumbList |
| Rating schema | 0 `AggregateRating`/`Review`. Not reintroduced. |
| Trust claims | "4.9" and "+10.000 valoraciones" are still visible, in the same places and the same number of times as before |
| `og-image.jpg` | 200 |
| Sitemap | 30 URLs, unchanged |
| Git | Nothing committed. `stash@{0}` is kept. Protected files have an empty diff. |

---

## 12. Known remaining issues

1. **Font-swap layout shift.** CLS 0.025 on desktop `/` and 0.051 on `/planes` (unchanged), 0.077 on `/canales/kids` mobile (see §4), and 0.113 on `/preguntas-frecuentes` (unchanged; the FAQ section moves when the font loads). Fixing this means changing how the fonts load (§14).
2. **Total Blocking Time on mobile is still high** (about 600–1,400 ms in the lab). What is left is mostly React/Next.js runtime and hydration plus Google Analytics, not the site's own code.
3. **WhatsApp bubble text is clipped.** "¿Necesitas ayuda? ¡Chatea con nosotros!" in `FloatingWhatsApp.tsx` is cut off at every width. **NOT CHANGED — PROTECTED.** It needs the owner's approval.
4. **The WhatsApp share text was briefly changed.** A wording change to `ShareButtons.tsx` (the article share title) also changed the prefilled text of the WhatsApp share link. It was **reverted to the original** before the final build. The final HTML matches the baseline WhatsApp links exactly.
5. **Channel pages send about 145 KB of serialized channel data in the page** (about 26 KB gzipped). This comes from the protected channel data and can't be reduced without changing how that data is used. Not touched.
6. **`/instalacion` still uses framer-motion** (166 KB first-load JS). It was not in the tested route list and has many animations. It is listed for approval (§14).
7. **Brand-colour contrast failures** (§8). Need a design decision.
8. **The support box inside some blog articles is slightly wider than a 320 px screen.** This is inside article content, so it was not changed (no article rewrites). The page itself does not scroll sideways.
9. **Small text and tap-target warnings.** Footer links at 12–13 px and decorative 10–11 px labels are the existing design.
10. **Unused files still in the repository:** `GlobalServerMap.tsx`, `use-mobile`, `utils`. They don't ship to visitors. Removal needs approval.

---

## 13. Deferred Phase 3 SEO/content work

These items are documented only. No changes were made.

* **Keyword stuffing.** "Mejor IPTV España" and similar phrases are repeated in headings, body text, alt text and labels. The text needs a natural-language edit.
* **Too much `<strong>`.** Bold is used on large parts of the body text, so it has lost its meaning.
* **Heading structure.** Several pages skip heading levels or use headings for styling. Some H2/H3 text is a list of keywords.
* **Anchor text.** Many internal links use the same keyword anchor. They should be more descriptive and varied.
* **Titles and meta descriptions.** Some are long or close duplicates of each other. Review per page.
* **Inconsistent figures.** `/opiniones` shows "1.280+ opiniones" while the site elsewhere shows "+10.000 valoraciones". Channel/VOD counts also differ between pages. The owner should decide on one consistent set (the 4.9 / +10.000 claims stay as approved).
* **Grammar and style** in marketing text and some article passages.
* **English jargon in visible text:** "Anti-Freeze", "Uptime", "Streaming", "VIP", "4K Ultra HD". Decide what to keep as brand language and what to translate.
* **Channel page text** (meta descriptions and intro text produced by the channel template). It can be rewritten without touching channel data.
* **Blog articles:** consistent internal links to `/planes`, the hub and related posts; check image alt texts.

---

## 14. Changes requiring owner approval

| # | Proposal | Benefit | Risk / why approval is needed |
|---|---|---|---|
| 1 | **Brand-colour contrast.** Use a darker red or a lighter yellow for small text, e.g. yellow on red only for large text. | Accessibility score and readability. Fixes the remaining Lighthouse contrast failures. | Changes the brand look |
| 2 | **WhatsApp bubble clipping** in `FloatingWhatsApp.tsx`. Allow the text to wrap or shorten it. | Readable help message | Protected component |
| 3 | **Google Analytics loading.** Load it after user interaction, or after the page is idle. | Up to about 179 KB less third-party JS during load; lower TBT | Some very short visits might not be tracked. Consent/legal setup should be checked at the same time. |
| 4 | **AVIF images** (`images.formats: ['image/avif','image/webp']`) | Typically 20–30 % smaller images | More image transformations on Vercel (cost/quota), and the first request to each image is slower |
| 5 | **Font loading.** Fewer Poppins weights, or `display: optional`, or preloading only the weights used above the fold. | Removes most of the remaining CLS (0.025–0.113) and saves 1–3 font files | `optional` can show the fallback font on slow first visits. Fewer weights changes the look slightly. |
| 6 | **Typography plugin for articles** (UI-12) | Cleaner article markup in future | Changes how all existing articles look; needs a visual review per article |
| 7 | **Convert `/instalacion` from framer-motion** with the same CSS approach | About 50 KB less route JS on that page | Many custom animations; needs a visual check |
| 8 | **Delete unused files** (`GlobalServerMap.tsx`, `use-mobile`, `utils`) and later framer-motion itself | Cleaner code base | None for visitors, but it removes code |
| 9 | **Phone number inventory.** Nothing was changed. | — | Decide which numbers are current |
| 10 | **Resize `profile.webp` source** (649 KB) | Repository size only; visitors already get a resized version | Protected WhatsApp asset |

### Phone number inventory (#9)

| Location | Number | Purpose | Status |
|---|---|---|---|
| `lib/seo.ts:44` `CONTACT.phone` | +44 7549 589503 | WhatsApp contact; also shown on `/atencion-al-cliente` | Protected, unchanged |
| `lib/seo.ts:46` `CONTACT.officialPhone` | +34 933254558 | Organization schema `telephone` only. Not assumed to be WhatsApp. | Unchanged since Phase 1 |
| `app/opiniones/page.tsx:30` | +447462159850 | Local WhatsApp number on the reviews page (different from `CONTACT.phone`) | Ambiguous. Not changed. Confirm whether it is current. |
| `app/atencion-al-cliente/page.tsx:208`, `app/canales/[slug]/page.tsx:397`, `app/instalacion/page.tsx:464`, `app/politica-de-garantia/page.tsx:32` | `'+31612345678'` | Placeholder fallback (Dutch format) in WhatsApp link builders, only used if the main number is missing | Not changed (WhatsApp logic) |
| `app/components/FloatingWhatsApp.tsx:25` | `'+34612345678'` | Placeholder fallback in the WhatsApp widget | Protected, not changed |

---

**Phase 2 stops here.** Nothing will be committed, pushed or deployed, and Phase 3 will not start, until the owner has reviewed this report and given explicit approval.
