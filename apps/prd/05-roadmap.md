# oriz.in PRD v2 05: roadmap

Draft for owner review. Written 2026-12-12. Public repo: no private data, no secrets.
Category and subcategory names come from `00-overview.md` section 10 (master table). This file does not restate that list.
Tags: `[VERIFIED]` checked on an official page or in repo files. `[LIKELY]` one source or a search summary. `[GUESS]` planner judgment.

## 1. Fixed rules for every phase

- Owner pays ₹0: no card, no paid plan, no trial, no new domain. Owned domains: `oriz.in`, `chirag127.com`, one more.
- Users may pay through a gateway with per-sale fees (Razorpay for India, Paddle for abroad) `[VERIFIED fees: https://razorpay.com/pricing/, https://www.paddle.com/pricing]`.
- Every leaf repo builds, tests and deploys alone. Parents depend on children only. `oriz-root` aggregates.
- Every repo the owner makes gets a page at `oriz.in/<category>/<repo-slug>/`.
- Stop point: 70% of any free limit. Tell the owner. Never upgrade on our own.

## 2. Starting point (today)

| Item | Today | Tag |
| --- | --- | --- |
| Categories | 16 hubs plus site pages, names in `00-overview.md` section 10 | VERIFIED (repo) |
| Content | 843 posts across 16 blog hubs | VERIFIED (brief) |
| Apps | 10 tool apps | VERIFIED (brief) |
| Stack | Next.js 16 static export on Cloudflare Workers Free (current baseline only; target is Astro after the phase 2 pilot) | VERIFIED (repo) |
| Auth, data, API | Firebase Spark; GitHub JSON; Hono plus Turso | VERIFIED (repo) |
| Backup | Netlify Free | VERIFIED (repo) |
| File budget | About 5 files per Next.js page; 20,000 files per Worker version; 100 Workers per account | LIMITS VERIFIED, <https://developers.cloudflare.com/workers/platform/limits/> |

## 3. Phases

Each phase ends only when every done check passes in CI or is recorded with evidence.

### Phase 0: contracts (week 1)

Goal: lock the rules that all later work depends on.

- Write the `oriz.json` leaf manifest schema: slug, category, type, title, summary, links, channels.
- Types: web, pwa, android, flutter, desktop, extension, userscript, cli, mcp, npm, dataset, bot, guide.
- Put the category tree in one JSON file in the data repo, with W3C manifest category strings.
- Publish `oriz-json-schema` to npm (free public package).

Done checks:

- Schema test validates 3 sample manifests and rejects 3 bad ones.
- Tree test: every category in `00-overview.md` section 10 is in the JSON tree, and no extra ones.
- Privacy scan finds no family, shop, personal or work names in schema samples.

### Phase 1: repo tree (weeks 1 to 2)

Goal: three-level Git submodule layout.

- `oriz-root` holds one umbrella per category (`oriz-<category>`). Umbrellas hold leaf repos.
- Add `oriz.json` to every existing leaf.
- Each leaf gets its own CI that builds without any parent checkout.
- Root CI: `git submodule update --init --recursive --depth 1`, then merge all `oriz.json` files into `catalog.json`.

Done checks:

- Each leaf CI passes from a clean clone of that leaf only.
- Root CI builds `catalog.json`; count equals the number of leaf submodules.
- Lint: no leaf has an import or path that points to a parent repo.

### Phase 2: Astro pilot, one hub (weeks 2 to 3)

Goal: prove the content stack change with numbers before moving all 843 posts.

- Port one mid-size blog hub to Astro with the same slugs.
- Measure files per page and JS bytes per page against the Next.js build.

Done checks:

- URL set diff old vs new: 0 missing, 0 changed.
- Files per page measured and written to this PRD. Target: 2 or fewer `[GUESS]`.
- Lighthouse mobile performance 90 or more on hub home and one post.
- Go or no-go recorded. If no-go, stay on Next.js and split Workers by hub instead.

### Phase 3: content migration (weeks 3 to 5)

Goal: move all 16 blog hubs, one at a time.

- Same slugs. Redirects only where a slug truly must change (avoid this).
- Each hub ships its own sitemap child.
- Old Next.js hub stays live until its Astro twin passes all checks.

Done checks per hub:

- URL set diff: 0 missing.
- 0 broken internal links.
- Post count equals the old count. Total across hubs equals 843.

### Phase 4: catalog pages (weeks 5 to 6)

Goal: every repo gets a proper page under its category.

- Build category pages and repo pages from `catalog.json` at build time. No live API calls.
- Each repo page lists install links per channel (web, APK, F-Droid, Microsoft Store, AMO, Edge, Greasy Fork, npm, PyPI).
- Discovery Action: weekly scan of GitHub topics `oriz` and `oriz-<category>`, opens a PR to add new submodules.
- Gate: a repo page stays `noindex` until it has unique text and at least one real asset.

Done checks:

- Every submodule in the tree has exactly one page.
- Orphan check: every page reachable from a hub link. CI fails on any orphan.
- Noindex gate test passes on a sample thin repo.

### Phase 5: tools and apps as leaves (weeks 6 to 9)

Goal: the 10 tool apps become independent leaf repos.

- New tools: Vite plus React, each its own leaf with its own Worker or sub-path.
- Existing Next.js tools move only when next edited.
- Native only where needed: Capacitor when a web app exists, Flutter for new cross-platform apps, Kotlin with Jetpack Compose for deep Android features, Tauri 2 for desktop.
- Shared UI: `@oriz/ui` and `@oriz/tokens` on npm with semver. Leaves pin versions.

Done checks:

- Each tool leaf deploys from its own repo and works with the root offline.
- All 10 apps listed in `catalog.json` with at least one install channel.
- Lint: no vendor SDK import outside the kit `adapters/` folder.

### Phase 6: findability (weeks 8 to 10)

- Sitemap index with one child per hub and per repo type. Real git `lastmod`.
- IndexNow on changed URLs after each deploy.
- Search Console and Bing Webmaster Tools, sitemap index submitted.
- JSON-LD by page type from one shared component.
- `/llms.txt` and `/llms-full.txt` from the sitemap data.

Done checks:

- Sitemap schema test passes. No child over 50,000 URLs `[VERIFIED limit]`.
- IndexNow job passes in the deploy workflow.
- JSON-LD validates for each page type in a sample set.

### Phase 7: earning (weeks 10 to 12)

- Tips: Ko-fi link first. GitHub Sponsors after a check of its terms.
- Paid plans: Worker checks Firebase ID token plus an entitlement row in Turso. Only a signature-checked webhook writes entitlements.
- One provider-neutral billing adapter in the kit.
- Legal pages: privacy, terms, refund, contact.
- AdSense on content hubs only, after enough original content.

Done checks:

- No paid content in any static bundle (grep test on build output).
- Webhook test: bad signature rejected, good signature writes one row.
- Ad placement test: no ad on tool pages or `noindex` pages.

### Phase 8: scale and exit path (ongoing)

- Split a hub into its own Worker on route `oriz.in/<category>/*` before 18,000 files.
- Monthly limit review of every free service against the 70% stop point.
- Keep all output static so Netlify or a paid host works with no code change.
- First paid step, only with owner approval: Workers Paid at US$5 per month `[VERIFIED: https://developers.cloudflare.com/workers/platform/pricing/]`.

Done checks:

- File count per Worker reported in CI; warn at 15,000, fail at 18,000.
- Netlify backup builds the core from the same output.

## 4. Migration map from today

| Today | Target | Phase |
| --- | --- | --- |
| 843 posts in 16 Next.js hubs | 16 Astro hubs, same slugs | 2 to 3 |
| 10 Next.js tool apps | 10 leaf repos, Vite plus React when edited | 5 |
| GitHub JSON data | Same, plus `catalog.json` and category tree JSON | 0 to 1 |
| Hono plus Turso API on `api.oriz.in` | Same; core logic free of Workers-only APIs | 5 |
| Firebase Spark auth | Same; Firebase Hosting not used | 7 |
| One Worker for the site | One Worker per hub when needed | 8 |
| `chirag127.com` | Author domain; 301 to `oriz.in/me/` or canonical | 1 |
| Third domain | Backup mirror, previews or short links | 8 |

## 4.1 Redirects (moved from v1 roadmap)

Rules: 301, one hop, straight to the final URL. Use Cloudflare Bulk Redirects (subpath rows first). Every row lives in `redirects.json` and is tested in CI.

| Old | New | Kind |
| --- | --- | --- |
| `/blog/*` | `/read/blog/*` | subpath |
| `/design/*`, `/images/*` | `/tools/design/*`, `/tools/images/*` | subpath |
| `/pdf/*`, `/invoice/*`, `/resume/*` | `/tools/files/<x>/*` | subpath |
| `/markets/*` | `/tools/markets/*` | subpath |
| `/cards/*` | `/money/cards/*` | subpath |
| `/learning/*` | `/learn/*` | subpath |
| `/privacy/`, `/terms/`, `/contact/` | `/about/<x>/` | URL rows |

Steps: export live URLs from sitemaps into the list, turn on the list, test each old URL returns one 301 to a 200, submit new sitemaps, keep old ones 30 days `[GUESS]`. Rollback: turn off the list.

## 5. Risks

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Astro pilot fails its numbers | Wasted 1 week | Phase 2 go or no-go; fall back to Worker split |
| Slug changes during migration | Lost rankings | URL set diff per hub; never rename slugs |
| Thin auto-made repo pages | Google scaled content policy | `noindex` gate until unique text and an asset |
| Free limit cut by a vendor | Outage or forced upgrade | 70% stop point; static output; adapters |
| Submodule pointer drift | Stale root | `repository_dispatch` bumps; Renovate weekly as backup |
| GitHub Actions limits | Slow or failed CI | Staggered crons, `concurrency` groups |
| Private data in a public repo | Leak | CI scan of `oriz.json` and READMEs; betterleaks before push |
| Gateway KYC or GST rules | Payments blocked | Legal pages first; ask a CA near the GST threshold |
| Store fees need a card | Breaks ₹0 rule | Play, Chrome Web Store, Apple only with owner approval |
| Two stacks during migration | More upkeep | One hub at a time; deadline per hub |

## 6. Open questions (recommended answer first)

1. Move content to Astro? Recommended: yes, after the Phase 2 pilot passes.
2. Adopt the topic layer plus form layer split (add `tech` and `home`)? Recommended: yes, but only after `00-overview.md` section 10 is updated; this roadmap follows that table.
3. Paths or subdomains for categories? Recommended: paths (`oriz.in/<category>/`); subdomains only for `api` or apps that need their own origin.
4. `chirag127.com`: 301 to `oriz.in/me/`, or keep a separate author site with canonical? Recommended: 301.
5. Third domain use? Recommended: Netlify backup mirror.
6. Pay US$25 once for Google Play? Recommended: no for now; ship APKs on GitHub Releases and F-Droid.
7. Pay about US$5 once for the Chrome Web Store? Recommended: no for now; use AMO and Edge Add-ons. `[LIKELY fee]`
8. Allow AI training bots in robots.txt? Recommended: allow, for reach.
9. Start paid plans in Phase 7, or later? Recommended: Phase 7, tips first.
10. Razorpay as first gateway? Recommended: yes, with Paddle for foreign payers.
11. Discovery by GitHub topic with PR review? Recommended: yes, PR review stays the source of truth.
12. Rewrite old Next.js tools now, or when next edited? Recommended: when next edited.
13. Hindi pages: which phase? Recommended: after Phase 6.

## 7. Sources

- <https://developers.cloudflare.com/workers/platform/limits/>
- <https://developers.cloudflare.com/workers/platform/pricing/>
- <https://nextjs.org/docs/app/guides/static-exports>
- <https://developers.google.com/search/help/crawling-index-faq>
- <https://razorpay.com/pricing/>
- <https://www.paddle.com/pricing>
- <https://support.google.com/googleplay/android-developer/answer/6112435>
- Research notes: `oriz-research/2026-12-12/` (local, not in this repo)

## 8. Go or no-go per phase

| Phase | Go when |
| --- | --- |
| 1 | Every leaf CI passes from a clean clone; catalog count equals leaf count |
| 2 | URL diff 0 missing; files per page 2 or fewer; Lighthouse mobile 90 or more |
| 3 | All posts build at new paths; sampled 50 old URLs each return one 301 to a 200 |
| Later phases | Their done checks above pass, and every service is under 70% of its free limit |
