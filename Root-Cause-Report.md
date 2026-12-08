# Root-Cause Report: Google indexing loss on mejoriptv.org

Date: 2026-12-08. Analysis only. No project file was edited, deleted, committed, pushed or deployed.
Everything below was checked again from scratch, in the code and on the live site. The old reports (Analyse.md, Phase 1–3, Final Verification) were used only as a list of claims to test, and as the only source of the historical Search Console figures. I had no access to Search Console.

Labels: **CONFIRMED** = proven by code, command output or live response · **LIKELY** = strong evidence, not provable without data I do not have · **RULED OUT** = checked and not a problem.

---

## A. Verdict

**The site is not technically blocked from indexing today.** Every URL that should be indexed returns 200, is in the sitemap, has `index, follow`, a self-canonical, correct hreflang and no `X-Robots-Tag`. Googlebot Smartphone gets exactly what a browser gets. The pages render in mobile Chrome with no errors, and production matches `HEAD`. Another round of technical fixes will not bring the pages back.

The most probable causes, in order:

1. **Google is making a quality and trust decision about the site as a whole. It is not a crawl problem.** (LIKELY, about 70 % confidence)
   - "Crawled – currently not indexed" means Google fetched the page and chose not to keep it.
   - The two big drops (21 Sep: 21 → 12 indexed; 4 Oct: → 5) happened while **no code changed**. There are no commits between 8 Sep and 2 Oct, and the 2 Oct commit only changed a support URL.
   - What drives the decision is what the site *is*:
     - a young domain whose core offer is retransmitted paid TV (Movistar+, DAZN, LaLiga, Champions, Netflix, HBO Max, Disney+ and others, for 29 € per 3 months);
     - backed by 15 blog posts built on one template, half of which target the same "best IPTV to buy" searches.
2. **The articles Google rejected are still, word for word, the same articles.** (CONFIRMED)
   - The fix rounds changed templates, schema, metadata and prices.
   - The bodies of the 12 older articles changed by **0–5 words** between the October version and `HEAD`.
   - All 15 articles, including the 3 written on 6 Dec, share an identical skeleton.
3. **It is too early to judge the December fixes either way.** (CONFIRMED)
   - Production has served the current build for about 45 h (`Age: 162660` on the homepage).
   - According to the old GSC export, Google last crawled most of these URLs between 6 Sep and 14 Oct.
   - The "still there" status in GSC describes the **old** site. Google has not reprocessed the new one yet.
   - Low-priority URLs on a low-authority domain are often recrawled only every few weeks.

Two side notes:
- Because of the intentional `noindex` on `/canales/*` and the legal pages, the "Indexed" count can **drop further** even if everything else improves. The old report lists `/canales/kids` as probably one of the indexed pages. This is expected; it is not a bug.
- I could not check from here: manual actions, copyright removal notices (Lumen), and whether the Vercel firewall treats **real** Googlebot IPs differently. These are in §F and should be checked first. A positive result on any of them would rank above everything else in this report.

---

## B. Problems ranked by impact on indexing

### B1. Site-level trust and quality: what the site offers and claims (LIKELY, high impact)

**Proof**

The visible text on live pages, extracted from the server HTML:

- Homepage `/`:
  - 21 mentions of streaming brands. Examples: "accede a temporadas completas de netflix, hbo max, amazon prime, disney+ y apple tv+"; "laliga ea sports, champions league, premier league, dazn, movistar+ y eventos ppv".
  - 24 mentions of sports competitions.
- `/planes`: 7 brand and 13 competition mentions, with prices of 29 / 39 / 59 € (`lib/pricing.ts:13-15`).
- `/soporte/suscripcion-iptv-deportes-4k-laliga-f1-ufc`: 34 competition mentions.
- Count command: `node -e` over `docs.json` with brand and competition regexes (see the scratchpad scripts).

What this means:
- In Spain, rights holders actively take action against unlicensed IPTV sellers.
- Google demotes sites that receive many valid copyright removal notices. It also applies stricter quality thresholds to sites whose main purpose is selling access to content they do not appear to license.
- I could not confirm whether notices exist for this domain, so this stays **LIKELY**, not CONFIRMED.

**Supporting signals** (CONFIRMED present):

- Domain history starts on 2026-09-06 (first commit `9aac59f`).
- Old Seobility data: 1 referring domain (not re-verified).
- Authorship:
  - Every article's author is "Soporte Técnico" (`lib/blog.ts:45, 344, 637 …`).
  - The BlogPosting schema names the author as an Organization, `app/soporte/[slug]/page.tsx:175-179`.
  - No named people anywhere.
- Unverifiable claims: "4.9", "+10.000 valoraciones", "99.9 %", "20.000+ clientes". The owner says the ratings are real (see memory), but the site shows no source for them.

**Affected URLs:** all.
**Files:** `app/page.tsx`, `app/planes/page.tsx`, `lib/blog.ts`, `lib/canales-data.ts`.
**Proposed fix:** see §E, steps 1–2 and 5–7. Parts of this are business decisions, not code.
**Risk:** high effort. This cannot be "patched".

### B2. Scaled, templated blog content with overlapping topics, bodies unchanged since Google rejected them (CONFIRMED present, impact LIKELY high)

**Proof**

- **Identical skeleton.** Counted from the live HTML of all 15 articles: every one has exactly `h2=5 h3=3 img=14 table=1`.
  - Command: `grep -o '<h2' | wc -l` and the same for h3, img and table, per file.
- **Boilerplate.** 3 identical blocks in 15/15 articles (WhatsApp help box, plan box, price box). The shared 5-word phrases between article pairs are only 13–17 %, so this is **not** near-duplicate text. The problem is the template.
- **Bodies unchanged.** Script `artdiff.mjs` compared `lib/blog.ts` at `f8eeaec` (14 Oct) with `HEAD`:
  - `como-elegir…` and `las-5-mejores…`: text unchanged.
  - The other 10 older articles: −1 to −5 words each.
  - The 3 new articles are new.
- **Search-intent overlap** (cannibalisation). 7 of 15 articles answer "which IPTV should I buy / how to choose a good one", and so do `/` and `/planes`:
  - `mejor-iptv-espana-2026-comparativa`
  - `mejor-suscripcion-iptv-espana-calidad`
  - `suscripcion-iptv-alta-calidad-verificar`
  - `iptv-al-mejor-precio-espana-calidad`
  - `como-elegir-el-mejor-servicio-de-iptv-estable-y-sin-cortes`
  - `probar-iptv-antes-de-contratar-guia-24-horas-espana`
  - `comprar-iptv-xtream-codes-seguro`

  Four more cover "4K / no buffering / sports": `iptv-4k-espana-sin-cortes-guia`, `solucionar-cortes-y-lag-en-iptv`, `ver-futbol-deportes-directo-espana-sin-cortes`, `suscripcion-iptv-deportes-4k-laliga-f1-ufc`.
- **Title promises something the page does not deliver.** `mejor-iptv-espana-2026-comparativa` is titled "comparativa de proveedores", but it names **no** provider. It describes "un proveedor premium" in general terms and recommends the site's own plan.
- **Keyword density.** Mostly normal (0.1–0.3 % for "mejor iptv" in articles). Two outliers:
  - `iptv-4k-espana-sin-cortes-guia`: "4k" 56 times in 2,012 words.
  - `mejor-iptv-espana-2026-comparativa`: "mejor iptv" 21 times, 2.2 %.

**Affected URLs:** all 15 `/soporte/*` URLs and `/soporte`.
**File:** `lib/blog.ts`.
**Proposed fix:**
- Merge the 7-article "choose/buy" cluster into 1–2 strong pages and 301 the rest to them.
- Rewrite the surviving articles with real, first-hand material: screenshots of the actual apps and settings, measured results, named authors.
- Drop the fixed template.
- Retitle or rewrite the "comparativa".

**Risk:** medium. Redirects must be added in `next.config.ts` together with sitemap changes.

### B3. Wrong dates sent to Google (CONFIRMED, impact low–medium)

**Backdated publication.** 5 articles were added in commit `4df75b3` (14 Oct 2026, `git show 4df75b3:lib/blog.ts`) but say they were published on `2026-09-06`:
- `lib/blog.ts:927, 1233, 1527, 1822, 2118`
- Slugs: `suscripcion-iptv-alta-calidad-verificar`, `iptv-al-mejor-precio-espana-calidad`, `mejor-suscripcion-iptv-espana-calidad`, `iptv-4k-espana-sin-cortes-guia`, `mejor-iptv-espana-2026-comparativa`.
- That date appears in the visible byline ("6 sept 2026"), in `datePublished`, in `article:published_time` and in the sitemap `lastmod`.

**Stale modification dates.** 10 older articles were edited on 6 Dec (commits `5fbc8b4`, `4109866`), but `updatedAt` still says `2026-09-06`:
- So the live sitemap `lastmod`, `dateModified` and `og:modifiedTime` all say 6 Sep.
- Live sitemap: 12 URLs with `<lastmod>2026-09-06T00:00:00.000Z</lastmod>`.

**Why it matters:** Google stops trusting `lastmod` on sites where it is wrong. A backdated `datePublished` is also a small trust signal.
**Fix:** set the true `publishedAt` (14 Oct for the 5) and set `updatedAt` = 2026-12-06 for the edited articles. Use them only for real edits from now on.
**Risk:** low.

### B4. Unsupported or contradictory claims left in the content (CONFIRMED, impact low–medium, adds to B1)

- `lib/blog.ts:3504`: "Únete a más de **1,200** clientes satisfechos". This contradicts the approved 20.000+, and the number uses English formatting. It is visible on `/soporte/como-elegir-el-mejor-servicio-de-iptv-estable-y-sin-cortes`.
- The "comparativa" title, see B2.
- **Fix:** align it with the approved figures (20.000+), using Spanish formatting.
- **Risk:** low.

### B5. `/instalacion`: install steps hidden in the server HTML, tips missing from it (CONFIRMED, impact low)

- `app/instalacion/page.tsx:403-436` renders each step with `opacity: isInView ? 1 : 0` and `transform: scale(0)`. The raw live HTML contains **11** `style="opacity:0…"`.
- `app/instalacion/page.tsx:~466`: `{isInView && (…tip…)}`. The "Consejo" tips are **absent** from the server HTML.
- Google's renderer normally fires IntersectionObserver because it renders with a tall viewport, so this is low impact. It is still the only page whose main content depends on JavaScript plus the viewport.
- **Fix:** render visible by default, like `AnimatedSection.tsx` already does, and always render the tips.
- **Risk:** low.

### B6. Every page links to 10 noindexed URLs (CONFIRMED, impact low)

- BFS crawl (`links.mjs`):
  - Each `/canales/*` page (6) and each legal page (4) has 33 inbound links.
  - 30 % of site-wide navigation targets are `noindex`.
- This is allowed and consistent with the owner's decision. It only spreads internal links thinner.
- **Fix (optional):** keep the footer links, and remove `/canales/*` from the header/menu if those pages are not meant to rank.

### B7. Minor (CONFIRMED, negligible impact)

- **Dutch WhatsApp pre-fill text.** `app/soporte/[slug]/page.tsx:217-218`: "Hallo, ik wil graag een abonnement aanvragen." It is URL-encoded inside `href`, so not visible text. It is marked as protected in the old reports.
- **Two redirect hops.** `http://www.mejoriptv.org/` → 308 → `https://www.mejoriptv.org/` → 308 → `https://mejoriptv.org/`. Domain-level redirect in Vercel → Domains would make it a single hop.
- **Two robots meta tags on 404 pages** (`noindex` and `noindex, follow`). Harmless.
- **ESLint:** 11 errors and 1 warning (unescaped `"`, setState in an effect, `<img>` in not-found). None affects crawling or rendering.

---

## C. Checked and ruled out

| Area | What I checked | Result |
|---|---|---|
| Status codes | All 23 sitemap URLs, the 6 channel pages and the 4 legal pages, with a Googlebot Smartphone user agent and a desktop Chrome user agent, following redirects manually | All 200, no redirects. No difference between the two user agents in status, title, robots, canonical, H1 or size. **RULED OUT** |
| `X-Robots-Tag` | Response headers on every URL | Not present anywhere. **RULED OUT** |
| Meta robots | Raw HTML and rendered DOM | `index, follow` on all 23 indexable URLs. `noindex, follow` only on `/canales/*` and the 4 legal pages, as intended. **RULED OUT** |
| Canonical / hreflang | Raw and rendered | Exactly one self-canonical per page, inside `<head>`. `es-ES` and `x-default` both point to self. `?ref=x` canonicalises to the clean URL. `/planes/` → 308 → `/planes`. **RULED OUT** |
| Inherited or conflicting metadata | `app/layout.tsx:27-85` sets no canonical. Every route sets its own | One `<title>` per page. No metadata found in `<body>` after rendering (`canonOutsideHead: 0`). **RULED OUT** |
| robots.txt | Live file vs `app/robots.ts` | `Allow: /`, `Disallow: /api/`, correct sitemap URL. **RULED OUT** |
| Sitemap | Live vs `app/sitemap.ts` vs build route list | 23 URLs: exactly the indexable routes, all 200, no duplicates, no noindex URLs, apex host only. (Dates: see B3.) **RULED OUT** |
| www / http / trailing slash | curl | `https://www` → single 308 to apex. `http://` → 308. Trailing slash → 308. **RULED OUT** (except B7, two hops on `http://www`) |
| Legacy URLs | `/pakketten`, `/blog`, `/contact`, `/faq`, Dutch paths | `/pakketten` → 308 `/planes`. The others are 404, which is correct because none of them is linked anywhere. **RULED OUT** |
| `*.vercel.app` copies | `mejoriptv`, `mejor-iptv`, `mejoriptv-org`, `mejoriptv-git-main` `.vercel.app` | All 404. **RULED OUT** for those names (the real preview names are in §F) |
| Production vs Git | `next build` of `HEAD` in a scratch copy, then compared the visible-text hash with live for 8 pages | All 8 identical. **Production = HEAD.** **RULED OUT** |
| Stale cache | `X-Vercel-Cache: HIT`, `Age` ≈ 45 h, content = HEAD | No stale copy of the old site is being served. **RULED OUT** |
| Rendering | Headless Chrome 158 via DevTools protocol, Nexus 5X viewport, Googlebot user agent, all 22 indexable pages and 4 legal pages; then expanded to full page height | 0 JS exceptions, 0 console errors, 0 failed requests, 0 hydration warnings, 0 client redirects (final URL = requested URL). Hidden text is only collapsed FAQ answers and slider tabs, all present in the DOM. **RULED OUT** (except B5) |
| Client-side bailout | `useSearchParams` in `app/components/loading.tsx:8` | Wrapped in `<Suspense>` (`:59`). Build shows every route as static (○ or ●). **RULED OUT** |
| Soft 404 | Text length per page (rendered `main.innerText`: 1,562–13,731 characters) | No thin or empty indexable page. The smallest is `/atencion-al-cliente` (242 words), which is acceptable for a contact page. **RULED OUT** |
| Internal links | BFS from `/` over the server HTML | 33 internal URLs, **0 broken**, 0 links to redirects, every indexable page at click depth ≤ 2, **0 orphans** (the fewest internal links is 2, on `iptv-4k-espana-sin-cortes-guia`). **RULED OUT** |
| Structured data | Strict parse of every `<script type="application/ld+json">` | **0 parse errors.** No AggregateRating or Review. One Product, only on `/planes` (9 Offers = `lib/pricing.ts`). FAQPage only on `/preguntas-frecuentes`. (The "INVALID" in my first pass was the escaped RSC payload, not real tags.) **RULED OUT** |
| Language leftovers | Visible text of all indexable pages, scanned for Dutch and English words | No Dutch in visible text. The only English word is "series", which is also Spanish. **RULED OUT** (except B7, the `href` pre-fill) |
| Copied text | 4 distinctive sentences searched as exact phrases (web search) | No other site found with them. **RULED OUT within limits**: the search tool is US-based, not Google.es |
| Near-duplicate pages | 5-word containment between all pairs of indexable pages | At most 17 %, from the shared template, not copied text. **RULED OUT** as duplicate content (see B2 for the template problem) |
| Performance | curl with brotli | TTFB 0.13–0.34 s, HTML 21–44 KB on the wire. Build passes; First Load JS is 102–127 kB. **RULED OUT** |
| Build / types | `tsc --noEmit` (exit 0); `next build` of HEAD (38/38 static pages) | **RULED OUT** |
| Git history around the drops | `git log --date=iso` | No commit between 2026-09-08 and 2026-10-02. 2 Oct (`fbad510`) and 6 Oct (`b08d767`) only change the support URL. Slugs for articles and channels have not changed since September (checked at 6 commits). So **no URL was renamed or deleted** and no robots, noindex or canonical regression exists in Git at those dates. **RULED OUT** as a code-caused drop (with the caveat in §F about deploys made outside Git) |

---

## D. "FIXED" items in the old reports that are not really fixed

| ID / claim | Report | Reality now |
|---|---|---|
| **IDX-01** "FIXED (root causes on our side)" | Phase-1-Report.md:71 | **Not fixed, and the cause was never proven.** It assumes the cause was schema, canonical and the Dutch template (SD-01/02/03, BLOG-01, CAN-01). Those problems were real, but the indexed count fell on 21 Sep with no code change. The article bodies Google evaluated are unchanged (B2), and CONT-01/03 (content) were deferred. Calling indexing "fixed" was premature. |
| "Customers 20.000+ used consistently … No 25.000+ remains" | Final-Verification-Report.md §2 | "más de **1,200** clientes" is still live (`lib/blog.ts:3504`), see B4. |
| SM-01 "real `lastmod` for posts" | Phase-1-Report.md:60, 270; app/sitemap.ts comment "`lastModified` is a real content date" | False for 15 articles: 5 are backdated, and 10 were edited without updating `updatedAt`. See B3. |
| `/instalacion` "render tips server-side" (Analyse.md §6.3); PERF-02 "0 `opacity:0`" | Analyse.md:264; Phase-1-Report.md:93 | PERF-02 was verified on the **homepage** only. `/instalacion` still has 11 `opacity:0` and tips that are not in the server HTML. See B5. |
| BLOG-01 "No … Dutch UI string left" | Phase-1-Report.md:83 | Accurate for visible UI. The Dutch WhatsApp texts remain; the report disclosed this as protected. Partly fixed. |
| RED-01 www → apex | Phase-1-Report.md:88 | Works for `https://www` (1 hop). `http://www` still takes 2 hops. The Vercel Domains step in the checklist is still open. Mostly fixed. |
| Editorial item "five posts compete for the same searches", "all posts share 2026-09-06" | Final-Verification-Report.md §6 item 10 | Listed as an owner call, not as fixed. **Still true**, and it is now one of the main findings (B2, B3). |

Everything else I re-tested matches its report: prices, schema, canonicals, hreflang, 404 handling, `/pakketten`, broken links, the build.

---

## E. Fix plan (not applied)

Do these in order. Steps 1–3 cost nothing and decide how much the rest matters.

1. **Check the external blockers (§F 1–4) before changing anything:** Manual Actions, Security issues, Lumen, and the URL Inspection live test.
   - If there is a manual action or a cluster of copyright notices, that is the cause. Content work will not override it.
2. **Decide on the offer's wording.** This is the owner's decision and the highest-impact item.
   - Remove the third-party brand and competition claims from metadata, headings and the homepage hero first (`app/page.tsx`, `app/planes/page.tsx`, the article titles and keywords in `lib/blog.ts`).
   - Describe the service by its technology, devices, support and trial instead.
3. **Wait and measure before touching code again.**
   - Give the December deployment 3–4 weeks.
   - In GSC, use URL Inspection → Request indexing on `/`, `/planes`, `/instalacion` and the 2–3 strongest articles only.
   - Watch Crawl Stats for Googlebot hits after 2026-12-06.
4. **Fix the dates (B3)** in `lib/blog.ts`:
   - `publishedAt` = 2026-10-14 for the 5 October articles.
   - `updatedAt` = 2026-12-06 for the 10 edited ones.
   - The sitemap and schema update automatically.
5. **Consolidate the blog (B2):**
   - Keep one "cómo elegir / comparativa" guide and one "prueba 24 h" guide. 301-redirect the other 5 "choose/buy" articles to them (`next.config.ts` → `redirects()`), and remove them from `lib/blog.ts`, which removes them from the sitemap.
   - Keep the genuinely different how-to guides: IBO Player, Firestick apps, M3U vs Xtream, lag fixes, Smart TV/EPG.
6. **Rewrite the surviving articles for first-hand value:**
   - real screenshots of the apps and menus;
   - specific steps per TV brand and model;
   - measured bitrates and speeds;
   - a named author with a short bio on `/sobre-nosotros`.
   - Drop the fixed 5/3/14/1 template and the identical sales boxes, or keep only one short CTA.
7. **Correct the claims (B4):**
   - `lib/blog.ts:3504` "1,200" → approved "20.000+".
   - Rename or rewrite the "comparativa" so the title matches the content.
8. **Small technical tidy-ups (B5–B7):**
   - `/instalacion`: visible by default and tips always rendered.
   - www redirect at Vercel Domains level.
   - Translate the WhatsApp pre-fill, if the owner allows it.
   - Optionally remove `/canales/*` from the header menu.
9. **After each content deploy:** resubmit the sitemap, request indexing on the changed URLs only, and judge the result after 2–4 weeks, not 72 h.

---

## F. What I could not check: please check by hand

1. **GSC → Security & Manual actions.** Manual actions and Security issues. Not supplied, and not checked by any of the old reports.
2. **Copyright notices.** Search `mejoriptv.org` at <https://lumendatabase.org>. I did not send your domain to that service. Also check whether GSC shows "removed due to legal complaint" on any URL.
3. **The real Googlebot.**
   - In GSC, run URL Inspection → "Test live URL" on `/` and one article, and look at the screenshot and HTML.
   - In Vercel → Firewall, check for Attack Challenge Mode, Bot Protection or BotID rules and any blocks on Googlebot IP ranges. My tests used Googlebot's user agent from a normal IP, not Google's IPs.
4. **GSC → Settings → Crawl stats.** Did Googlebot actually fetch the pages after 2026-12-06? With which response codes?
5. **Which 3 URLs are indexed now.** If any of them is a `/canales/*` page, the intentional `noindex` will lower the count further.
6. **Vercel project settings:**
   - Deployment Protection settings and the real preview domain names;
   - whether any other project or domain serves the same content;
   - the Production branch = `main`.
7. **Deploys outside Git in Sep/Oct.** Analyse.md says production was then "not reproducible from Git", so content may have been deployed outside Git. Check Vercel → Deployments for any deploy around **19–21 Sep** and **1–4 Oct** that does not match a commit.
8. **Off-site signals.** Backlinks (GSC → Links) and any spammy links pointing to the domain.
9. **Google's own reading of the content.** Rich Results Test and Mobile-friendly view from Google's side, and a `site:mejoriptv.org` search on google.es. My phrase searches used a US search tool, not Google Spain.

---

### Method and side effects

- **Scripts and raw outputs** are in the scratchpad (`crawl/crawl.mjs`, `links.mjs`, `sim.mjs`, `render.mjs`, `artdiff.mjs`, `crawl.json`, `links.json`, `render.json`, `html/`), not in the repo.
- **Production build** was run on a `git archive HEAD` copy in the scratchpad, so `next-env.d.ts` and `.next` in the repo were not touched.
- **One side effect:** `tsc --noEmit` created an untracked `tsconfig.tsbuildinfo` in the project root. I removed it right away. `git status` is clean apart from this report.
