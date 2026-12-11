# oriz.in PRD 00: overview (v2)

Draft v2 for owner review. Written 2026-12-12. Replaces v1 of 2026-12-11.
This file is in a public repo. It holds no private data, no secrets and no work names.

Tags: `[VERIFIED]` checked on an official page. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

This file owns four canonical items. Other PRD files point here and do not restate them:

- Section 6: the money rules.
- Section 9: the glossary.
- Section 10: the master category tree (the single source of truth for names).
- Section 11: the URL scheme.

## 1. Vision

oriz.in is the one home for everything the owner builds.
Every repo (website, web app, Android or Flutter app, desktop app, extension, userscript, CLI, MCP server, package, dataset, bot or guide) gets a proper page on oriz.in, under its category.
Repos nest as Git submodules by category. Each leaf repo builds and runs on its own. The top repo (`oriz-root`) gathers them all.
Running the site costs the owner ₹0. Users may pay for optional extras.

## 2. Goals

| # | Goal | Done when | Check |
| --- | --- | --- | --- |
| G1 | One clear tree | The tree in section 10 lives in one JSON file, and every page has one main category plus up to 5 tags | Schema test on the tree JSON |
| G2 | Every repo listed | Every repo with an `oriz.json` has a page at `/<hub>/<sub>/<slug>/` (section 11) | CI compares the submodule list to the catalog |
| G3 | Leaves stand alone | Every leaf builds with no parent repo present | CI builds each leaf in a clean checkout |
| G4 | ₹0 to run | No card on file and no bill, for any service | Monthly limit review |
| G5 | Fast on cheap phones | Mobile LCP under 2.5 s, INP under 200 ms, CLS under 0.1 | Search Console and CI Lighthouse |
| G6 | Findable | Sitemap index, IndexNow, Search Console and Bing on every deploy | Sitemap check and IndexNow job |
| G7 | Portable | All output is static files plus a portable API, so a paid host later is a host swap | Lint: no vendor SDK outside kit adapters |
| G8 | Earn | Tips, ads, affiliates and optional paid plans, through gateways with per-sale fees only | Affiliate label lint, paywall test |
| G9 | Safe | Legal notices for money, health, civic and paid pages; no private data in public repos | Notice tests and private-data scan |

## 3. Non-goals

- No new domain purchases. The owner keeps the 3 domains already owned.
- No service that needs a card or can bill the owner. See section 6.
- No monorepo. It breaks the rule that leaves stay independent.
- No new Next.js projects once the Astro pilot passes (05-roadmap phase 2). If the pilot fails, content stays on Next.js and Workers split by hub.
- No Apple App Store for now (US$99 per year) `[VERIFIED]` https://developer.apple.com/support/enrollment/ . iOS users get the PWA.
- No Adult, Gambling or Regional hubs.
- No copied news, no scraping of sites that forbid it.
- No investment calls, no diagnosis or treatment advice, no look-alike government pages.
- No family, shop, personal or work data in any public repo.

## 4. Audience

| Item | Value |
| --- | --- |
| Country | India first; English now, Indian languages later |
| Device | Mostly phones on slow data `[GUESS]` |
| Main users | Students, job seekers, people doing tax and money tasks, small business owners, developers, curious readers |
| Developer users | People who want the owner's CLIs, MCP servers, packages, extensions and datasets |
| Needs | Quick single tasks, plain explanations, install links, no sign-in for basic use |

Design rules: tap targets at least 44 px, body text at least 16 px, no side scroll at 360 px, low JS on content pages, ad slots reserve their height, sign-in optional.

## 5. Success metrics

Targets are for 12 months after v2 launch. All are `[GUESS]` until measured.

| Area | Metric | Target |
| --- | --- | --- |
| Reach | Monthly users | 10,000 |
| Reach | Sitemap URLs indexed by Google | 80% |
| Coverage | Repos with an oriz.in page | 100% of repos with `oriz.json` |
| Speed | Mobile LCP, INP, CLS (p75) | 2.5 s, 200 ms, 0.1 |
| Quality | Broken internal links and orphan URLs | 0 |
| Cost | Money spent by the owner | ₹0 |
| Cost | Free limit headroom | Every service under 70% of its limit |
| Earn | AdSense approved | Yes, on content hubs |
| Earn | Paid plans live | At least 1, through Razorpay |
| Safety | Grievance replies | Acknowledge in 24 h, resolve in 7 days `[LIKELY]` |

## 6. Money rules (owner edits 2026-12-11/12)

These rules beat every other choice in the PRD.

### 6.1 Owner pays ₹0

- No card on file, no paid plan, no trial, no new domain.
- Use only services with a hard stop at the free limit, or no billing at all.
- Stop point: 70% of any free limit. At 70%, stop new work on that service and tell the owner. Never upgrade on our own.
- Free today means cheapest today. Still design so a paid host later is cheap and needs no code change.

### 6.2 Users may pay

- Most things stay free. Some features may be paid, the way Google does it.
- Allowed: subscriptions, memberships, one-off purchases and tips.
- Allowed only through gateways that charge per sale, with no setup or monthly fee.
- India: Razorpay, 2% domestic, up to 3% international, ₹0 setup `[VERIFIED]` https://razorpay.com/pricing/ . Backup: Cashfree `[LIKELY]`.
- Abroad: Paddle as merchant of record, 5% + 50 cents per sale `[VERIFIED]` https://www.paddle.com/pricing . Indian seller support `[LIKELY]`.
- Tips: Ko-fi (0% on one-off tips) `[LIKELY]` and GitHub Sponsors `[GUESS]`.
- Ads: AdSense on content hubs only, never on tools. Affiliates with a visible label.
- Paid content never goes in the static bundle. A Worker checks the sign-in token and an entitlement row, written only by a signature-checked gateway webhook.
- GST: register near ₹20 lakh yearly turnover `[LIKELY]`; ask a chartered accountant about exports.

### 6.3 Owner-approved only

These need a card or a fee, so they need the owner's approval each time: Google Play (US$25 once) `[VERIFIED]`, Chrome Web Store (about US$5 once) `[LIKELY]`, Cloudflare R2 (card at signup) `[LIKELY]`, Workers Paid (US$5 per month, first paid step) `[VERIFIED]`.

### 6.4 Free services in the plan

| Need | Service | Free limit | Tag |
| --- | --- | --- | --- |
| Main host | Cloudflare Workers static assets | 100,000 dynamic requests per day; static requests free; 20,000 files per version; 100 Workers | `[VERIFIED]` https://developers.cloudflare.com/workers/platform/limits/ |
| API | Hono on a Worker | Same as above | `[VERIFIED]` |
| Database | Turso Free, D1 Free as backup | Turso 500M reads, 10M writes per month, 5 GB | `[VERIFIED]` https://turso.tech/pricing |
| Sign-in | Firebase Auth Spark | 50,000 monthly active users, no card | `[VERIFIED]` https://firebase.google.com/pricing |
| Backup host | Netlify Free | 300 credits per month, about 15 GB | `[VERIFIED]` https://www.netlify.com/pricing/ |
| Code, CI | GitHub public repos and Actions | Standard runners free on public repos | `[LIKELY]` |
| Search | Pagefind | Runs in the browser | `[VERIFIED]` |
| Comments | Giscus | Free | `[VERIFIED]` |

GitHub Pages bans commercial sites, so it serves only free repo docs `[VERIFIED]`. Firebase Hosting is out (360 MB per day) `[VERIFIED]`.

## 7. Architecture in one page

Detail lives in `04-platform.md`. The Astro move depends on the phase 2 pilot result in `05-roadmap.md`.

- Content (posts, guides, one page per repo): Astro, no JS by default `[VERIFIED islands model]`. About 1 file per page `[LIKELY, not measured]`. Migrate one hub at a time with the same slugs.
- Tools and web apps: Vite + React, one leaf repo each, mounted into Astro as an island or a sub-path. Current Next.js tools move when next edited.
- No new Next.js: static export drops Server Actions, ISR, rewrites and headers `[VERIFIED]` https://nextjs.org/docs/app/guides/static-exports
- API: Hono on a Worker with Turso. No Workers-only APIs in core logic, so it can move to Node or a VPS `[LIKELY]`.
- Native: web plus PWA first. Capacitor when a web app exists, Flutter for new cross-platform apps, Kotlin + Compose only for deep Android features, Tauri 2 for desktop `[VERIFIED]` https://tauri.app/blog/tauri-20/ , WXT for extensions `[GUESS]`.
- Channels: APKs on GitHub Releases and F-Droid; Microsoft Store (free for individuals) `[VERIFIED]`; Firefox AMO and Edge Add-ons; Greasy Fork; npm and PyPI. All free.
- Hosting: each hub or app group may get its own Worker on route `oriz.in/<category>/*`. Split before about 18,000 files per Worker.

### 7.1 Repo layout

- Three levels of Git submodules: `oriz-root` holds category umbrellas `oriz-<category>`, which hold leaf repos.
- Leaf contract: each leaf has `oriz.json` (slug, category, tags, type, title, summary, links). Leaves never import from parents.
- Shared code ships as six public npm packages with pinned semver: `ui`, `tokens`, `seo`, `billing`, `auth`, `kit`, plus `oriz-json-schema`.
- Scope: today the kit publishes `@chirag127/*`. Keep it until the npm scope `@oriz` is checked free and claimed as a free npm org `[GUESS: availability not checked]`. If claimed, publish `@oriz/*` as new names, deprecate the old ones with `npm deprecate`, and move leaves when next edited. If not free, stay on `@chirag127/*`. PRD files write `@oriz/*` as the target name.
- Discovery: GitHub topics `oriz` and `oriz-<category>`; a scheduled Action validates `oriz.json` and opens a PR adding the submodule.
- Aggregation: `oriz-root` CI merges all `oriz.json` into one catalog JSON at build time. No runtime API calls.

### 7.2 Site pages

Every site footer links to: `/about/`, `/about/contact/`, `/about/privacy/`, `/about/terms/`, `/about/disclosure/`, `/about/refunds/`, `/about/grievance/`, `/help/`, `/settings/`. Refunds is new, because gateways check it at KYC.

## 8. Domains

| Domain | Role |
| --- | --- |
| `oriz.in` | The one main domain. Every category is a path `[VERIFIED: Google treats paths and subdomains alike]` https://developers.google.com/search/help/crawling-index-faq |
| `api.oriz.in` | API only. Subdomains only for a technical reason |
| `chirag127.com` | Author domain, linked by `sameAs`; 301 to `/me/` or canonical to oriz.in |
| Third owned domain | Netlify backup mirror only (one role). Staging uses workers.dev previews |

Slugs: one lowercase word when clear, else two hyphenated words. One slug everywhere (URL, submodule folder, menu, sitemap). Never rename after launch.

## 9. Glossary

| Term | Meaning |
| --- | --- |
| Form hub | A hub for a kind of thing: read, tools, apps, data, find, play, shop, community |
| Topic hub | A hub for a subject: tech, learn, work, money, health, home, travel, civic, causes, me |
| Hub | Any of the 18 top-level hubs in section 10. The first URL folder and an umbrella repo |
| Subcategory | A group inside a hub, such as `tools/files` |
| Tag | Up to 5 extra labels per page; topics also act as filters on form hubs |
| Leaf repo | A repo with `oriz.json` that builds and runs alone |
| Umbrella repo | `oriz-<hub>`, holds leaves as submodules |
| `oriz-root` | The top repo; depends on all umbrellas |
| Catalog | The merged JSON of every `oriz.json` |
| Type | Leaf kind: web, webapp, pwa, tool, game, android, flutter, capacitor, desktop, extension, userscript, cli, mcp, npm, pypi, package, dataset, api, bot, guide, blog. `webapp` and `game` are interactive browser apps; `package` means npm or pypi |
| Channel | Where a leaf is installed from, such as F-Droid or npm |
| Entitlement | A row that says a user paid for a feature |
| ₹0 rule | Owner pays nothing. Section 6.1 |
| Owner-approved | A channel or service that needs a card or fee. Section 6.3 |

## 10. Master category tree (single source of truth)

This is the only master tree. All PRD files and the tree JSON use these names exactly.
It stores id, name, parent and the W3C manifest category per hub. Each page has one main category plus up to 5 tags.
Changes from v1: added `tech` and `home`; topics separate from forms; `apps` now lists every repo type. All placements are `[GUESS]` for owner review.

### 10.1 Form hubs

| Hub | Subcategories | W3C category |
| --- | --- | --- |
| read | blog, guides, reviews, newsletter | news |
| tools | calculators, files, text-dev, generators-seo | utilities |
| apps | web, android, desktop, extensions, cli-mcp, packages, bots | productivity |
| data | india, markets, datasets-apis | utilities |
| find | search, directories, compare-local | navigation |
| play | games, quizzes, media | games |
| community | comments, forums, feedback | social |
| shop | buying-guides, deals, stores | shopping |

### 10.2 Topic hubs

| Hub | Subcategories | W3C category |
| --- | --- | --- |
| tech | dev, ai, security, web, hardware | utilities |
| learn | courses, exams, practice, study, reference | education |
| work | careers, jobs, business | business |
| money | calculators, tax, banking-cards, invest-insure | finance |
| health | calculators, fitness-food, conditions, services | health |
| home | food, pets, garden | lifestyle |
| travel | holidays-festivals, destinations, transport | travel |
| civic | schemes, documents, rights-elections, local | government |
| causes | give, volunteer, support-oriz | lifestyle |
| me | profile, projects, account | personalization |

### 10.3 Placement rules

- A repo's main hub is its form (an Android app goes in `apps/android`). Its topics go in tags.
- `apps/android` covers native Android and Flutter; `apps/desktop` covers Tauri and Electron; `apps/extensions` covers extensions and userscripts.
- Blog hubs stay under `/read/blog/<hub>/`; the 16 blog hubs map to topic tags.
- `me/projects` lists every repo from the catalog.

### 10.4 Totals

18 hubs (8 form, 10 topic) and 67 subcategories (30 form, 37 topic). Recount if a row changes.

## 11. URL scheme

- Hub: `/<hub>/`. Sub: `/<hub>/<sub>/`. Item or repo: `/<hub>/<sub>/<slug>/`.
- Tools keep `/tools/<group>/<tool>/`. Blogs: `/read/blog/<hub>/<post>/`. Cards: `/money/cards/`.
- Leaf sites on other origins set `rel=canonical` to the oriz.in page.
- All internal links end with `/`. Old URLs get one-hop 301s.

## 12. SEO, AI reach and paid fallback

- SEO and AI rules (robots.txt with AI crawler rules, `llms.txt`, Bing for Copilot and ChatGPT search, thin-page `noindex` gate against programmatic SEO risk) live in `04-platform.md` section 9.
- Paid fallback order, each only with owner approval: 1. Workers Paid (US$5 per month) `[VERIFIED]`. 2. Hetzner VPS with Coolify (from 5.49 EUR per month) `[VERIFIED price]` https://www.hetzner.com/cloud/ . Oracle Always Free and AWS stay out: they need a card, and AWS has no hard cap `[LIKELY]`.

## 13. Acceptance criteria for this file

| Item | Done when | Who checks, how |
| --- | --- | --- |
| 70% stop point | A monthly job reads each service's usage and opens an issue at 70% | CI job plus owner reads the issue |
| Refunds and grievance pages | `/about/refunds/` and `/about/grievance/` return 200 and are in the footer | Link check in CI |
| `/help/` and `/settings/` | Both return 200; old paths 301 in one hop | Redirect test |
| 16 to 18 hubs | `tech` and `home` exist in the tree JSON and have a hub page | Tree schema test |

## 14. Sources

Research notes of 2026-12-12 (private, not in this repo). Tagged URLs above are the public sources.

## Owner rule: minimum code (2026-12-12)

- Write the least code possible. Use the default shadcn/ui look; no custom colors or palettes.
- Use a library, ready-made component or open-source fork whenever it removes our own code.
- Good user experience and complete features come first.
