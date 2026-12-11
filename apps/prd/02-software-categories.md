# oriz.in PRD v2, part 02: software and form categories

Draft for owner review. Written 2026-12-12. Public repo: no private data, no secrets.
Category names follow the master tree in `00-overview.md`. If 00 and this file disagree, 00 wins.

Tags: `[VERIFIED]` checked on an official page. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

## 1. Scope

This part specifies the form hubs that hold software and interactive things:
`tools`, `apps`, `data`, `play`, `find`, `community`, `shop`.
Content hubs (`read`, `learn`) and topic hubs are in other parts.

Every form hub also works as a filter inside each topic hub.
Example: `/money/` can list money tools, money apps and money data.

## 2. Shared rules for every form hub

1. One leaf repo per product. It builds, tests and deploys alone. It never imports from a parent.
2. Each leaf has `oriz.json` at its root: `slug`, `category`, `type`, `topic`, `tags` (up to 5), `title`, `summary`, `links`, `channels`, `license`.
3. Each leaf is a submodule of its category umbrella (`oriz-tools`, `oriz-apps`, and so on). Umbrellas are submodules of `oriz-root`.
4. `oriz-root` CI merges all `oriz.json` files into one catalog JSON. Pages are built from it. No live API calls at runtime.
5. Every leaf gets a page at `oriz.in/<category>/<slug>/` with install or open links for each channel.
6. A repo page stays `noindex` until it has unique text and one real asset (screenshot, demo or file). Reason: Google's scaled content abuse policy. `[VERIFIED]` <https://developers.google.com/search/docs/essentials/spam-policies>
7. Owner cost is ₹0. Any channel that needs a card or a fee is optional and needs owner approval.
8. Shared UI comes from `@oriz/ui` and `@oriz/tokens` on npm, pinned by version. `[LIKELY free]`
9. JSON-LD type per page comes from the shared kit (section 10).

## 3. Product types (the `type` field)

| type | What it is | Default stack | Free channels | Paid channels (owner approval) |
| --- | --- | --- | --- | --- |
| web | Static site or page | Astro | Cloudflare Workers Free | none |
| webapp | Interactive tool or app in the browser, PWA | Vite + React | Workers Free | none |
| android | Native Android | Kotlin + Jetpack Compose (deep Android only) | GitHub Releases APK, F-Droid | Google Play, US$25 once `[VERIFIED]` |
| flutter | Cross-platform mobile app | Flutter | GitHub Releases, F-Droid | Google Play |
| capacitor | Web app wrapped for mobile | Capacitor | GitHub Releases, F-Droid | Google Play |
| desktop | Desktop app | Tauri 2 (Electron only if one Chromium is required) | GitHub Releases, Microsoft Store (free for individuals) `[VERIFIED]` | none |
| extension | Browser extension, MV3 | WXT `[GUESS]` | Firefox AMO, Edge Add-ons `[LIKELY]` | Chrome Web Store, about US$5 once `[LIKELY]` |
| userscript | Userscript | plain JS | Greasy Fork | none |
| cli | Command-line tool | Node (TypeScript) or Python | npm, PyPI, GitHub Releases | none |
| mcp | MCP server | TypeScript | npm, GitHub | none |
| package | Library | TypeScript or Python | npm, PyPI | none |
| dataset | Data files and docs | JSON, CSV | GitHub repo, static files on Workers | none |
| api | Public HTTP API | Hono on Workers | Workers Free | none |
| bot | Chat or social bot | Hono on Workers | Workers Free | none |
| game | Browser game | Vite + canvas or React | Workers Free | none |
| guide | Docs or guide site | Astro | Workers Free | none |

Sources: Play fee and testing rule <https://support.google.com/googleplay/android-developer/answer/6112435> and <https://support.google.com/googleplay/android-developer/answer/14151465> `[VERIFIED]`. Microsoft Store individuals <https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-individual-developer> `[VERIFIED]`. Tauri 2 mobile <https://tauri.app/blog/tauri-20/> `[VERIFIED]`.

Apple App Store is out: US$99 per year breaks the ₹0 rule. iOS users get the PWA. `[VERIFIED]` <https://developer.apple.com/support/enrollment/>

New personal Play accounts must run a closed test with 12 testers for 14 days. `[VERIFIED]`

### 3.1 Choosing native or web

1. Start web first (`webapp`, PWA). It costs ₹0 and needs no store.
2. Go native only when the web cannot do it: home screen widgets, background services, accessibility services, file system watchers, system tray, offline sync of large data.
3. Web app exists already: wrap with Capacitor. New cross-platform mobile app: Flutter. Deep Android only: Kotlin. Desktop: Tauri.

## 4. tools

Single-task utilities that run in the browser. No sign-in. Work offline after one visit.

| Sub | Holds |
| --- | --- |
| calculators | General calculators, unit and number converters. Topic calculators (money, health) live here and are also listed in their topic hub. |
| files | PDF, image, invoice and resume tools. All processing on the device. |
| text-dev | Text tools and developer tools (JSON, regex, encoders, diff). |
| generators | QR, password, color, design and static SEO checks. |
| ai | Browser AI tools with the user's own key. Keys stay on the device. |

Spec:

- Leaf type `webapp`. One leaf per tool family, not per tiny tool, to keep repo count sane. `[GUESS]`
- Mounted at `oriz.in/tools/<sub>/<slug>/` as a sub-path Worker or as an Astro island.
- Lighthouse mobile performance 90 or more. No ads within 150 px of any control. No AdSense on tools; affiliate links only, labeled.
- The 10 current Next.js tool apps stay as they are until each is next edited, then move to Vite + React.

## 5. apps

Installable or multi-feature products. The `apps` hub lists every product type from section 3 except `dataset`, `api` and `game`.

| Sub | Holds |
| --- | --- |
| web | PWAs: productivity, notes, kanban, whiteboard |
| mobile | android, flutter, capacitor |
| desktop | Tauri and Electron apps |
| extensions | Browser extensions and userscripts |
| dev | CLIs, MCP servers, packages |
| bots | Chat and social bots |

Spec:

- Each app page shows: what it does, screenshots, channel buttons (one per entry in `channels`), version, license, source link, changelog from GitHub Releases.
- Version and changelog are read at build time from the release, not at runtime.
- APK download links point to GitHub Releases. Signed with a key kept in CI secrets only.
- Data sync, when needed, goes through the shared Firebase Spark auth and the Hono API. Apps also work signed out.
- Install guide page per channel type at `oriz.in/apps/install/<channel>/` (PWA, APK sideload, F-Droid, AMO, Greasy Fork, npm).

## 6. data

| Sub | Holds |
| --- | --- |
| india | India in numbers, dated dashboards |
| markets | Market and fund data and tools (education only, no advice) |
| datasets | Dataset directory: one page per `dataset` leaf |
| apis | Public JSON endpoints, the Hono API docs, MCP docs |

Spec:

- Each dataset leaf holds files plus a `datapackage.json` or schema, a source list and a last-updated date.
- Dataset pages use schema.org `Dataset` with license and source.
- Every number shows its source link and date. Stale data (older than its stated refresh period) shows a warning.
- API lives at `api.oriz.in` (subdomain for a technical reason). Free-tier limits: Workers 100,000 dynamic requests per day `[VERIFIED]` <https://developers.cloudflare.com/workers/platform/pricing/>

## 7. play

| Sub | Holds |
| --- | --- |
| games | Board games, puzzles, small arcade games |
| quizzes | Trivia, twenty questions |
| media | Links to video channels, open-license music, podcasts |

Spec:

- Leaf type `game` or `webapp`. Offline play after one visit.
- No real-money gambling. No loot boxes.
- Scores stay on the device by default. Optional sync with sign-in.

## 8. find

| Sub | Holds |
| --- | --- |
| search | One Pagefind index over the whole catalog and all hubs |
| directories | Curated Indian sites, link-only news directory |
| compare | Static side-by-side comparisons of products and services |
| catalog | The full oriz catalog: every repo, filterable by category, type, topic, channel |

Spec:

- `catalog` is built from the merged catalog JSON. Filters run client-side.
- Pagefind index per hub, merged at query time, so one hub can rebuild alone. `[GUESS]`
- No scraping of sites that forbid it. Directory entries are hand-picked links.

## 9. community

| Sub | Holds |
| --- | --- |
| comments | Giscus on posts and repo pages |
| forums | GitHub Discussions, answered questions, events |
| feedback | Bug and idea forms that open GitHub Issues on the right leaf repo |
| contribute | How to contribute to any leaf: issues, PRs, translations |

Spec:

- Feedback routes to the leaf repo named in `oriz.json`, not to `oriz-root`.
- No open user posting of listings. Moderation follows the IT Rules grievance duty: a named grievance contact page. `[LIKELY]`

## 10. shop

| Sub | Holds |
| --- | --- |
| buying-guides | Affiliate comparisons with a visible disclosure |
| deals | Dated deal lists, removed when expired |
| stores | Links to stores and marketplaces |
| oriz-plus | Paid plans and memberships for oriz products, when they exist |

Spec:

- Affiliate links use `rel="sponsored"` and a visible label. Amazon Associates India first. `[LIKELY]`
- Paid plans: users may pay; owner pays ₹0. Gateways: Razorpay for Indian payers (2% domestic, no setup fee) `[VERIFIED]` <https://razorpay.com/pricing/> and Paddle as merchant of record for foreign payers (5% + 50 cents) `[VERIFIED]` <https://www.paddle.com/pricing>. Indian seller support on Paddle is `[LIKELY]`.
- Paid content never ships in the static bundle. A Worker checks the Firebase ID token and an entitlement row in Turso. Only a signature-checked webhook writes entitlements. `[GUESS]`
- One provider-neutral billing adapter in the shared kit. Leaves can switch gateway without touching parents.
- Required before KYC: privacy, terms, refund and contact pages.
- Most features stay free. Paid tiers add sync, limits or extras only. `[GUESS]`

## 11. Structured data per type

| type | schema.org |
| --- | --- |
| web, guide | WebSite or CollectionPage |
| webapp, game | WebApplication |
| android, flutter, capacitor, desktop, extension | SoftwareApplication with `operatingSystem` and `offers` price 0 |
| cli, mcp, package, userscript | SoftwareSourceCode plus SoftwareApplication |
| dataset | Dataset |
| api, bot | WebAPI `[GUESS]` or SoftwareApplication |
| shop items | Product with Offer |

Every page also gets BreadcrumbList and a canonical URL on oriz.in. Leaf sites on their own host point `rel=canonical` to the oriz.in page.

## 12. Acceptance checks (CI)

| Check | Fails when |
| --- | --- |
| oriz.json schema | Missing or invalid field, unknown `type` or `category` |
| Independence | A leaf build references `../` outside its repo or a parent package |
| Channel links | Any install link returns non-200 |
| Privacy scan | `oriz.json` or README holds personal data, secrets or work names |
| Orphan pages | A catalog page has no inbound link |
| Thin page gate | A repo page is indexable without unique text and one asset |
| Ad placement | An ad renders within 150 px of a control, or any ad on a tools page |
| Cost rule | A paid channel is listed without `ownerApproved: true` |

## 13. Open questions for the owner

1. Approve Google Play (US$25 once, card)? Default: no, APK plus F-Droid.
2. Approve Chrome Web Store (about US$5 once, card)? Default: no, AMO plus Edge.
3. One leaf per tool, or one per tool family? Default: per family.
4. Name of the paid tier sub (`oriz-plus` is a placeholder).

## 14. Status

UNTESTED: plan only. Framework file counts and WXT were not measured or checked.

Type note: `webapp` and `game` are in the 00 glossary type list.
