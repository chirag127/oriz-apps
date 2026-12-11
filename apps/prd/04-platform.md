# oriz.in PRD 04: platform (v2)

Draft for owner review. Written 2026-12-12. Replaces the platform parts of the v1 set.
This file is in a public repo. It holds no private data, no secrets and no work names.
Category names, slugs and URL scheme come from `00-overview.md` sections 11 and 10. This file does not restate them.

Tags: `[VERIFIED]` checked on an official page. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

## 1. Rules this file follows

- Running oriz.in costs the owner ₹0. No card, no paid plan, no trial, no new domain.
- Users may pay. Subscriptions, memberships and one-off sales are allowed through a gateway that charges only per-sale fees.
- Free today is the cheapest way today. Every choice must also have a cheap paid path later, with no redesign.
- Every repo the owner makes gets a page on oriz.in under its category.
- Leaf repos build and run alone. Parents depend on children only. `oriz-root` aggregates everything.
- More than one framework is fine when each is the best for its job.

## 2. Frameworks per job

| Job | Framework | Why | Tag |
| --- | --- | --- | --- |
| Content (843 posts, 16 hubs, guides, repo pages) | Astro | Ships no JS by default; islands for interactive parts | `[VERIFIED]` islands model; file count per page `[LIKELY]`, not measured |
| Tools and web apps | Vite + React, one leaf repo each | Builds and deploys alone; mounts into Astro as an island or a sub-path | `[LIKELY]` |
| API | Hono on Cloudflare Workers | Small, also runs on Node, Bun and Deno | `[LIKELY]` portability not checked in Hono docs |
| Android app that wraps a web app | Capacitor | Reuses the web code | `[LIKELY]` |
| New cross-platform mobile app | Flutter | One code base for Android, iOS, desktop | `[LIKELY]` |
| Deep Android features (widgets, background, accessibility services) | Kotlin + Jetpack Compose | Android is Kotlin-first | `[VERIFIED]` <https://developer.android.com/kotlin/first> |
| Desktop app | Tauri 2 (Electron only when the same Chromium is required) | Small binaries; also targets Android and iOS | `[VERIFIED]` <https://tauri.app/blog/tauri-20/> |
| Browser extension | WXT (Manifest V3) | One code base for Chrome, Firefox, Edge | `[GUESS]` not checked this round |
| CLI, MCP server, library | Node (TypeScript) on npm; Python on PyPI when needed | Free registries | `[LIKELY]` |
| Bot | Hono or plain Worker on Cloudflare Workers | Same host as the API | `[LIKELY]` |

### 2.1 Next.js

- No new Next.js projects. Static export drops Server Actions, ISR, cookies, rewrites, redirects, headers and default image optimization. `[VERIFIED]` <https://nextjs.org/docs/app/guides/static-exports>
- Existing Next.js tool code stays until each tool is next edited, then it moves to Vite + React.
- Skip Hugo, Eleventy, Nuxt, SvelteKit and TanStack Start for now. Each adds a second content stack or UI language. Review TanStack Start in 2027. `[GUESS]`

### 2.2 Migration to Astro

- One hub at a time. Keep every slug. CI compares old and new URL sets and fails on any missing URL.
- Pilot: build one hub in Astro, then count its files and JS bytes. Go on only if files per page and JS drop. `[GUESS]` effort about 1 to 2 weeks for 16 hubs.
- Field Core Web Vitals pass rates seen in studies: Astro 48 to 72%, Next.js 29 to 37%. Observational, not controlled. `[LIKELY]`
- Pin all versions from npm at the start of the work. Versions in notes are `[GUESS]`.

## 3. Repo layout and the leaf contract

### 3.1 Layout

- Polyrepo with Git submodules in three levels: `oriz-root`, then one umbrella per category (`oriz-read`, `oriz-tools`, `oriz-apps` and the rest, per `00-overview.md` section 10), then leaf repos.
- No monorepo. It would break the rule that leaves stay independent. `[VERIFIED]` trade-off.
- Leaf repo names follow `oriz-<cat>-<sub>` or `oriz-<cat>-<slug>`, as in `00-overview.md`.

### 3.2 `oriz.json` in every leaf

Each leaf has an `oriz.json` at its root. Fields:

| Field | Meaning |
| --- | --- |
| `slug` | Final URL part; never renamed after launch |
| `category`, `sub` | Values from the master table in `00-overview.md` section 10 |
| `type` | `web`, `pwa`, `android`, `flutter`, `desktop`, `extension`, `userscript`, `cli`, `mcp`, `npm`, `dataset`, `bot`, `guide`, `content` |
| `title`, `summary` | Plain text for the repo page |
| `tags` | Up to 5 tags (one main category plus 5 tags, like Google Play) `[LIKELY]` |
| `links` | One link per install channel: web, APK, F-Droid, store, npm, PyPI, Greasy Fork, AMO, Edge |
| `manifestCategories` | W3C web manifest `categories` strings `[VERIFIED]` <https://w3c.github.io/manifest-app-info/> |
| `index` | `true` only after the page passes the content gate in section 9.4 |

A JSON Schema for this file ships in the `oriz-json-schema` npm package.

### 3.3 Discovery and aggregation

1. The owner adds the topics `oriz` and `oriz-<category>` to a new repo.
2. A scheduled Action in `oriz-root` lists repos by topic through the GitHub REST API, checks each `oriz.json` against the schema, scans for private data, and opens a PR that adds the submodule to the right umbrella.
3. The reviewed submodule list is the source of truth, not the topic search.
4. `oriz-root` CI runs `git submodule update --init --recursive --depth 1`, merges every `oriz.json` into one `catalog.json`, and builds category and repo pages from it. No live API calls at runtime.
5. Pointer bumps: a leaf release sends `repository_dispatch` to its umbrella; the umbrella passes it to `oriz-root`. Payload stays under 10 top-level properties. `[LIKELY]`
6. Renovate's `git-submodules` manager is beta and off by default. Turn it on only as a weekly safety net after a test. `[VERIFIED]` <https://docs.renovatebot.com/modules/manager/git-submodules/>

### 3.4 CI limits

GitHub Free: 20 concurrent jobs, 6 hours per job, 256 matrix jobs, 1,000 `GITHUB_TOKEN` requests per hour per repo. Standard runners in public repos cost nothing. Stagger crons and use `concurrency` groups. `[VERIFIED]` <https://docs.github.com/en/actions/reference/limits>

## 4. Shared kit

- Published as free public npm packages with semver: `@oriz/ui`, `@oriz/tokens`, `@oriz/seo`, `@oriz/billing`, `@oriz/auth`, `oriz-json-schema`. `[LIKELY]` free for public packages.
- Leaves pin versions. Renovate groups kit updates into one PR per leaf.
- Leaves import the kit from npm, never from a parent folder. This keeps leaves independent.
- Every outside service sits behind an adapter in the kit (`adapters/`). Lint fails on a vendor SDK import outside it.
- The kit holds: design tokens, header and footer, PWA setup, JSON-LD component, analytics adapter, auth adapter, billing adapter, consent banner.

## 5. Auth

- Firebase Authentication on the Spark plan: 50,000 monthly active users, no card. `[VERIFIED]` <https://firebase.google.com/pricing>
- Sign-in is optional. It adds sync, saved items and paid access only.
- Do not use Firebase Hosting. It allows only 360 MB of transfer per day. `[VERIFIED]` same page.
- The `@oriz/auth` adapter hides Firebase, so a move to another provider changes one package.
- Workers verify the Firebase ID token for any protected route.

## 6. Payments and subscriptions

Users may pay. The owner pays nothing up front. Fees are per sale only.

| Need | Choice | Fees | Tag |
| --- | --- | --- | --- |
| Tips, memberships | Ko-fi, GitHub Sponsors | Ko-fi 0% on tips, 5% on memberships; Sponsors not checked | Ko-fi `[LIKELY]`; Sponsors `[GUESS]` |
| Indian payers | Razorpay | 2% domestic cards and UPI, up to 3% international; ₹0 setup and yearly; 18% GST on the fee | `[VERIFIED]` <https://razorpay.com/pricing/> |
| Foreign payers | Paddle (merchant of record, handles VAT and sales tax) | 5% + 50 cents per sale | Fee `[VERIFIED]` <https://www.paddle.com/pricing>; Indian seller support `[LIKELY]` |
| Backup Indian gateway | Cashfree | 2.99% international; mandate fees apply | `[LIKELY]` |

- Skip Patreon (10%), Buy Me a Coffee (5%), Stripe India (reported invite-only) and Lemon Squeezy (reported closed to new sellers). `[LIKELY]`
- Razorpay subscription add-on rate is unresolved (0.9% vs 0.5% on two pages). Check before launch.

### 6.1 How paid access works

1. The user signs in with Firebase.
2. The user pays through Razorpay or Paddle.
3. Only a signature-checked webhook on a Worker writes an entitlement row in Turso.
4. A Worker checks the ID token and the entitlement row, then serves the paid content.
5. Paid content never sits in the static bundle. It lives in Turso or a private repo pulled by the Worker. Not in R2, which may need a card. `[GUESS]`, not tested.

- The `@oriz/billing` adapter is provider-neutral. Leaves switch gateways without touching parents.
- Keys and webhook secrets stay in Worker secrets. Never in the public repo.
- Publish privacy, terms, refund and contact pages before KYC; gateways check them.
- GST: register near ₹20 lakh yearly turnover (₹10 lakh in special-category states). `[LIKELY]` Export treatment of foreign sales `[GUESS]`: ask a chartered accountant.

### 6.2 Ads and affiliate

- AdSense on content hubs only (read, learn), never on tools or `noindex` pages. Apply only after enough original content. `[VERIFIED]` <https://support.google.com/adsense/answer/9724>
- Amazon Associates India on shop and tool pages, with a visible label and `rel="sponsored"`. Rates vary by category. `[LIKELY]`

## 7. API and data

- Hono on Workers. Core logic uses no Workers-only APIs, so it can move to Node, Bun or a VPS later. `[LIKELY]`
- Host: `api.oriz.in`. Subdomains only for technical reasons, never for content. `[VERIFIED]` https://developers.google.com/search/docs/appearance/site-names
- Database: Turso free (500M reads, 10M writes per month, 5 GB). D1 free is the fallback (5M rows read, 100K written per day, 5 GB; errors at the cap, never bills). Both are SQLite, so a move is easy. `[VERIFIED]` https://turso.tech/pricing and https://developers.cloudflare.com/d1/platform/pricing/
- Public data stays as JSON in the data repo. The category tree is one JSON file there, with id, name, parent and IAB, W3C, Play and Apple IDs.

## 8. PWA and native app pipeline

### 8.1 Web first

Every product starts as a static page plus a PWA (manifest plus service worker). It costs ₹0 and needs no store. iOS users get the PWA. `[LIKELY]`

### 8.2 Channels

| Type | Build | Free channels | Owner approval needed |
| --- | --- | --- | --- |
| Android | Capacitor, Flutter or Kotlin | APK on GitHub Releases, F-Droid | Google Play: US$25 once, card, 12 testers for 14 days `[VERIFIED]` https://support.google.com/googleplay/android-developer/answer/14151465 |
| iOS | PWA | Web | App Store US$99 per year: skip `[VERIFIED]` https://developer.apple.com/support/enrollment/ |
| Desktop | Tauri 2 | GitHub Releases, Microsoft Store (free for individuals) `[VERIFIED]` https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-individual-developer | None |
| Extension | WXT | Firefox AMO, Edge Add-ons `[LIKELY]` | Chrome Web Store, about US$5 once, card `[LIKELY]` |
| Userscript | Plain JS | Greasy Fork `[LIKELY]` | None |
| CLI, MCP, library | Node or Python | npm, PyPI `[LIKELY]` | None |
| Bot | Worker | Cloudflare Workers free | None |

Any channel with a card or yearly fee is optional and owner-approved only.

### 8.3 Release flow

1. Leaf CI builds and signs on a tag (signing keys in CI secrets).
2. It uploads to each free channel and updates `links` in `oriz.json`.
3. It sends `repository_dispatch` up the chain so the repo page shows the new version.

## 9. SEO and AI discoverability

### 9.1 Sitemaps and pings

- Sitemap index with one child per hub and per repo type. Limits: 50,000 URLs or 50 MB per sitemap. Real git `lastmod`; no `priority` or `changefreq`. `[VERIFIED]` https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- After each deploy, CI sends IndexNow only changed URLs (up to 10,000 per POST, key at `/{key}.txt`). `[VERIFIED]` https://www.indexnow.org/documentation
- Register in Google Search Console and Bing Webmaster Tools. Bing feeds Copilot and part of ChatGPT search. `[LIKELY]`

### 9.2 robots.txt

- Always allow Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot.
- Training bots (GPTBot, ClaudeBot, Google-Extended, CCBot) allowed by default; owner may change. Blocking Google-Extended does not affect Search. `[VERIFIED]` https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers

### 9.3 Markup and links

- `@oriz/seo` renders JSON-LD by page type: WebSite, Organization, CollectionPage, BreadcrumbList, BlogPosting, WebApplication, SoftwareApplication, SoftwareSourceCode, Dataset, Product and Offer. `[LIKELY]`
- `/llms.txt` and `/llms-full.txt` built from the sitemap data. No major engine confirms use; cost is near zero. `[LIKELY]`
- Every page has a canonical URL on oriz.in. Leaf sites on other origins point `rel=canonical` to the oriz.in page.
- CI fails on any orphan URL. House rule: every page within 3 clicks of home. `[GUESS]`
- `chirag127.com` is the author domain, linked by `sameAs`, and 301s to `oriz.in/me/`.

### 9.4 Content gate for repo pages

A repo page stays `noindex` until it has unique text and at least one real asset (screenshot, demo or download). Google's scaled content abuse policy applies "no matter how it's created". `[VERIFIED]` https://developers.google.com/search/docs/essentials/spam-policies

## 10. Hosting and limits

| Item | Free limit | Tag |
| --- | --- | --- |
| Workers Free | 100,000 dynamic requests per day; static asset requests free and unlimited; no card | `[VERIFIED]` https://developers.cloudflare.com/workers/platform/pricing/ |
| Files per Worker version | 20,000 (25 MiB per file) | `[VERIFIED]` https://developers.cloudflare.com/workers/platform/limits/ |
| Workers per account | 100 | `[VERIFIED]` same page |
| Routes and custom domains | 1,000 routes, 100 custom domains per zone | `[LIKELY]` |
| Firebase Spark | 50,000 MAU auth | `[VERIFIED]` |
| Netlify Free (backup mirror on the third domain) | 300 credits per month, about 15 GB | `[VERIFIED]` https://www.netlify.com/pricing/ |
| GitHub Pages | Non-commercial only: repo docs, never paid pages | `[VERIFIED]` https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits |

- Split rule: when a Worker passes about 18,000 files, move a category to its own Worker on route `oriz.in/<category>/*`. URLs never change.
- Each leaf deploys its own Worker. `oriz-root` routes paths to them.
- Stop point: 70% of any free limit. Stop new work there and tell the owner (from `00-overview.md` section 6).
- Avoid R2, Oracle Always Free and AWS for now: they need a card, and AWS has no hard cap. `[LIKELY]`

## 11. Cheap paid path later

Only with the owner's approval. All output is static files plus a portable API, so each step is a host swap, not a redesign.

| Step | Cost | What it adds | Tag |
| --- | --- | --- | --- |
| Workers Paid | US$5 per month | 10M requests, 100,000 files per version, 500 Workers; no code change | `[VERIFIED]` |
| R2 | Usage-based; 10 GB free, free egress | Paid file storage | `[LIKELY]` |
| Hetzner VPS + Coolify | From 5.49 EUR per month before VAT | Long-running servers | Price `[VERIFIED]` https://www.hetzner.com/cloud/; specs `[GUESS]` |

## 12. CI checks owned by this file

- Schema check on every `oriz.json`; private-data scan on `oriz.json` and README.
- Old vs new URL set compare during migration.
- Sitemap schema, orphan URL and canonical checks.
- No vendor SDK import outside kit `adapters/`.
- File count per Worker under 18,000.
- Affiliate label lint and no ads on `noindex` or tool pages.

## 13. Open items

- Measure Astro files and JS per page on the pilot hub.
- Check GitHub Sponsors fees, Razorpay subscription rate, Paddle support for Indian sellers, WXT and Chrome fee on official pages.
- Ask a chartered accountant about GST on foreign sales.

## 14. Acceptance criteria

| # | Done when | Check |
| --- | --- | --- |
| P1 | Every Worker version has under 18,000 files | CI file count |
| P2 | JS per page is 220 KB gzip or less | `check:budget` in CI |
| P3 | No vendor SDK import outside kit `adapters/` | Adapter lint |
| P4 | Gateway webhooks reject a bad signature and accept a good one | Webhook signature test |
| P5 | Every `oriz.json` passes the schema | Schema check |
