# oriz.in PRD 00: overview

Draft for owner review. Written 2026-12-11. Source of truth for scope: `../plan.md`.
This file is in a public repo. It holds no private data and no secrets.

Tags: `[VERIFIED]` checked on an official page or in repo files. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

This file owns three canonical lists. Other PRD files point here and do not restate them:

- Section 7.1: site pages and their paths.
- Section 7.2: the URL scheme.
- Section 10: the merged category and subcategory table.

## 1. Vision

oriz.in is one family of free, open-source websites for India.
It covers 16 standard website categories, plus site pages on every site.
Each category keeps the normal meaning of its website type, based on what the visitor does.
Every site is fast on a cheap phone, works offline as a PWA, and costs ₹0 to run.

## 2. Goals

| # | Goal | Done when | CI check |
| --- | --- | --- | --- |
| G1 | One clear structure | 16 categories, each with 3 to 5 merged subcategories, live at `/<category>/` | Nav JSON test: 16 categories, 3 to 5 subs each |
| G2 | Phone first | Every page passes a 360 px wide layout check with no side scroll | Playwright check at 360 px |
| G3 | Installable | Every site has a Serwist service worker and a web manifest | Manifest and service worker check |
| G4 | ₹0 to run | No card on file anywhere; every service is on a free plan | Monthly manual limit review (no CI) |
| G5 | Portable | Every outside service sits behind a swappable adapter in the shared kit | Lint: no vendor SDK import outside kit `adapters/` |
| G6 | Reuse | Forks of open-source projects with commercial-use licenses where they fit | License check script: each fork's `LICENSE` is MIT, Apache-2.0, BSD or ISC; GPL and AGPL fail |
| G7 | Earn a little | Ads, labeled affiliate links and voluntary donations cover effort, not costs | Affiliate label lint (`rel="sponsored"` needs a visible label) and ad placement test (no ad within 150 px of a control) |
| G8 | Findable | Build-time sitemaps, Search Console, Bing and IndexNow on every site | Sitemap schema check on each `out/`; IndexNow job in the deploy workflow must pass |
| G9 | Safe | Legal guardrails for money, health, civic and comments pages are met | Banned-word lint, notice tests (PRD 04) |

## 3. Non-goals

- No paid plan, trial, card, or domain purchase. Ever, unless the owner changes the rule.
- No payment gateway or checkout in phase 1 to 3. Buying happens on partner sites.
- No open classifieds or user posting of listings (abuse and IT Rules duties).
- No copied news headlines. News is a link-only publisher directory.
- No live weather, no scraping of IRCTC or other sites that forbid it.
- No investment advice, buy or sell calls, signals or return promises (SEBI).
- No diagnosis or treatment advice on health pages.
- No look-alike government pages: no emblems, no official styling.
- No server rendering by default. A server build only for an app that needs it.
- No native mobile apps in the app stores. PWAs only.
- No second framework now. Astro is revisited only if a site passes 15,000 files.

## 4. Audience

| Item | Value |
| --- | --- |
| Country | India first; English now, Hindi and other Indian languages later |
| Device | Most Indian web visits are on phones. Planning assumption, no public source checked yet `[GUESS]` |
| Network | Assume slow and patchy mobile data; pages must work offline after one visit |
| Scale | About 3,000 to 10,000 monthly users in total (planning estimate, not measured) `[GUESS]` |
| Main users | Students, job seekers, salaried people doing tax and money tasks, small business owners, curious readers |
| Needs | Quick single tasks, plain explanations, official links, no sign-in for basic use |

### Design rules that follow

- Tap targets at least 44 px. Body text at least 16 px.
- Low JS on content pages. Images sized and lazy loaded.
- Ad slots reserve their height, so the page does not jump.
- Sign-in is optional. It only adds sync and saved items.

## 5. Success metrics

Targets are for 12 months after the category restructure. All are `[GUESS]` until measured.

| Area | Metric | Target | How measured |
| --- | --- | --- | --- |
| Reach | Monthly users, all sites | 10,000 | Free analytics adapter |
| Reach | Pages indexed by Google | 80% of sitemap URLs | Search Console |
| Speed | Mobile LCP (75th percentile) | under 2.5 s | Search Console Core Web Vitals |
| Speed | Mobile INP and CLS | INP under 200 ms, CLS under 0.1 | Search Console Core Web Vitals |
| Quality | Lighthouse mobile performance | 90 or more on home and one tool per site | CI Lighthouse run |
| Quality | Broken internal links | 0 | CI link check |
| PWA | Sites installable | 100% | Manifest and service worker check in CI |
| Cost | Money spent | ₹0 | No billing accounts exist |
| Cost | Free limit headroom | Every service under 70% of its limit | Monthly limit review |
| Earn | AdSense approved | Yes, on the main domain | AdSense dashboard |
| Earn | Affiliate links labeled | 100% | Lint rule in CI |
| Safety | Grievance replies | Acknowledge in 24 h, resolve in 7 days (IT Rules 2021 timelines) `[LIKELY]` | Grievance inbox log |

## 6. The ₹0 rule

Everything must be free. This rule beats every other choice in this PRD.

- No card on file, no paid plan, no trial, no domain purchase.
- Only services with a hard stop at the free limit, or with no billing at all.
- Stop point: 70% of any free limit. At 70%, stop new work on that service and tell the owner. Never upgrade. This is the one stop point for all PRD files.
- Earnings are allowed (ads, affiliates, donations), but no service is bought with them.
- Per-sale fees are allowed only where the seller pays nothing up front, and only in a later phase.

### Free services in the plan

| Need | Service | Free limit (summary) | Tag |
| --- | --- | --- | --- |
| Main host | Cloudflare Workers static assets | 100,000 Worker requests per day; static asset requests free; 20,000 files per version; 25 MiB per file | `[VERIFIED]` |
| Backup host | Netlify Free | 300 credits per month, hard stop; about 15 credits per production deploy | `[LIKELY]` |
| Code and data | GitHub public repos and Actions | Free for public repos | `[VERIFIED]` |
| Database | Turso Free | 100 databases, 5 GB, 500M rows read and 10M written per month, no card | `[LIKELY]` |
| Sign-in | Firebase Auth, Spark plan (behind the auth adapter) | No card for no-cost products; email-link limits unknown | `[LIKELY]` |
| Errors | Sentry Developer | About 5,000 errors per month | `[GUESS]` |
| Redirects | Cloudflare Bulk Redirects | 15 rules, 5 lists, 10,000 URLs | `[LIKELY]` |
| Comments | Giscus on GitHub Discussions | Free | `[VERIFIED]` |
| Newsletter | beehiiv free | 2,500 subscribers | `[VERIFIED in plan.md]` |
| Search | Pagefind (built at build time) | No service, runs in the browser | `[VERIFIED]` |

Vercel is out: the Hobby plan bans commercial use `[VERIFIED]`.

Acceptance criterion before phase 1 starts: every `[LIKELY]` or `[GUESS]` row above (Netlify, Turso, Firebase Spark and email-link limits, Sentry, Bulk Redirects) is checked on the service's official pricing or limits page. The page URL and the check date are added to this table, and the tag becomes `[VERIFIED]`. Any row that fails the ₹0 rule blocks phase 1. The same check covers PRD 05 section 18.

## 7. Architecture in one page

Detail lives in `05-platform.md`. This is the summary.

- Framework: Next.js 16 static export (`output: 'export'`, `trailingSlash: true`) by default `[VERIFIED in repos]`.
- Public data: JSON files in GitHub repos, read at build time. A daily GitHub Actions job refreshes snapshots.
- Live or private data: one small Hono API on a Cloudflare Worker (`oriz-api`) with Turso. Hono also runs on Node, so the API can move to a VPS later `[LIKELY]`. The only API spec is PRD 05 section 10.
- Shared kit: ports and adapters for auth, sync, database, storage, email, analytics, errors and payments. Apps import ports, never vendor SDKs.
  - Storage adapter: none at first. When a file store is needed, use GitHub repo files or Google Drive (Drive code exists in `sync`). Cloudflare R2 is out, since it needs a card `[LIKELY]`.
  - Payments adapter: a stub that throws (PRD 05 section 9).
- PWA: Serwist on every site `[VERIFIED in oriz-text]`.
- Hosts: Cloudflare Workers for each site; Netlify Free as a weekly backup deploy.
- Repos: umbrella repos with Git submodules. Level 1 `oriz-<cat>`, level 2 `oriz-<cat>-<sub>`, level 3 `oriz-<cat>-<sub>-<subsub>`.

### 7.1 Site pages (canonical list)

Every site shows the same site pages. They are not a category. Every footer links to all of them.

| Page | Path | Holds |
| --- | --- | --- |
| About | `/about/` | What oriz is, licenses, fork credits |
| Contact | `/about/contact/` | Public contact alias and GitHub Issues link |
| Privacy | `/about/privacy/` | Data stored, consent, delete-my-data, DPDP notice |
| Terms | `/about/terms/` | Terms of use |
| Disclosure | `/about/disclosure/` | Ads, affiliate links, and the general "not advice" disclaimer for money, health and civic pages |
| Grievance | `/about/grievance/` | Grievance contact, timelines, report steps |
| Help | `/help/` | How to use the sites, install the PWA, sign in |
| Settings | `/settings/` | Theme, consent choices, AI settings |

Total: 8 site pages. The home site serves some of these at root paths today (`/privacy/`, `/terms/`, `/contact/`) `[VERIFIED in oriz-root AGENTS.md]`. Those move under `/about/` with one-hop 301s.

### 7.2 URL scheme (canonical)

- Tools: `/tools/<group>/<tool>/`. The group is the short name used today, so tool URLs change only once: `text`, `dev-tools`, `images`, `documents` (with `pdf`, `invoice`, `resume`), `design`, `seo`, `calculators`, `converters`, `money`, `health`, `markets`.
- Tool subcategory hubs: `/tools/<sub>/` (for example `/tools/files/`). A hub lists its groups and links to the group pages. Tool URLs do not carry the sub slug.
- Blogs: `/read/blog/<hub>/<post>/`.
- Everything else: `/<category>/<sub>/<item>/`. The exception is cards, at `/money/cards/`, which stays a short path inside `banking-cards`.
- Internal links end with `/`.

## 8. Build order

1. Sign-in. Done when Google sign-in and sync work on one live site and on `/me/account/`.
2. The 111-answer build. Done when every grill answer is marked done with evidence.
3. Category restructure. Done when the merged repos exist, redirects pass a link check, and the Worker count is under 50.
4. Later: members-only articles (server check), level 3 repos, more languages.

## 9. Glossary

| Term | Meaning |
| --- | --- |
| Category | One of the 16 top-level sections, such as `tools`. It is the first URL folder and a level 1 repo. |
| Subcategory | A merged group inside a category, such as `tools/files`. A level 2 repo. |
| Item | One page, tool or post inside a subcategory. Level 3 only when it needs its own repo. |
| Site pages | The 8 pages in section 7.1. On every site, not a category. |
| Umbrella repo | A repo that holds child repos as Git submodules. |
| Link-out guide | A static page of curated links to other sites. No own software. |
| Static export | A build that outputs plain HTML, CSS and JS files. No server needed. |
| Worker | A Cloudflare Worker that serves one site's static files, or the API. |
| Adapter | Kit code that wraps one outside service behind a stable port, so the service can be swapped. |
| Port | The interface an app calls, such as `auth.signIn()`. Apps never import vendor SDKs. |
| Kit | The shared package of adapters, UI parts, auth, sync and the AI widget. |
| PWA | Progressive web app: installable, works offline. Built with Serwist. |
| ₹0 rule | Nothing that can bill. See section 6. |
| Status | `exists`, `build`, `link-out guide`, `later` or `skip`. |
| Hub | One of the 16 blog topics under `/read/blog/<hub>/`. |

## 10. Final merged category table (master)

This is the only master table. PRD 01 to 06 point here and do not restate the list.
The owner asked for 3 to 5 broad subcategories per category. Small ones are folded together.
`plan.md` has 85 level 2 rows (84 repos plus 1 `skip`). This table has 54. Old names stay as level 3 folders or tags, so no content is lost.
Slugs use short hyphen names (`text-dev`, not `text-and-dev`). Repo names follow `oriz-<cat>-<sub>`. All merges are `[GUESS]` planner choices for owner review.

| Category | Sub | Holds | Merged from | Status |
| --- | --- | --- | --- | --- |
| read | blog | 16 blog hubs, shared blog code | blog | exists |
| read | guides | How-to, checklists, glossary, FAQ, sourced reference | guides + reference | later |
| read | reviews | Independent software and book reviews | reviews | later |
| read | newsletter | Sign-up and archive | newsletter | link-out guide |
| learn | courses | Free course directory, Indian-language learning | courses + languages | link-out guide |
| learn | exams | Original prep, syllabus checklists | exams | build |
| learn | practice | Quizzes, mock tests, flashcards | practice | exists |
| learn | study | Timers, grades, explainers, AI tutor | study | exists |
| tools | calculators | General calculators, unit and number converters | calculators + converters | build |
| tools | files | PDF, images, invoice, resume | images + documents | exists |
| tools | text-dev | Text tools, developer tools | text + dev-tools | exists |
| tools | generators-seo | Design tools, QR and other generators, static SEO checks | design + seo + generators | exists (design) |
| apps | productivity | Tasks, kanban, pomodoro, notes, whiteboard | productivity + notes + whiteboard | later |
| apps | ai | Browser AI with the user's own keys | ai | later |
| apps | get-apps | Extensions, CLIs, PWA install guides | extensions + cli + install | build |
| data | india | India in numbers, dated dashboards | india + dashboards | build |
| data | markets | Market and fund tools and data | markets | exists |
| data | datasets-apis | Dataset directory, public JSON, MCP docs | datasets + apis | exists (in `oriz-root`) |
| find | search | One Pagefind search over all sites | search | build |
| find | directories | Curated Indian sites, including the only news link directory | directories + news links | link-out guide |
| find | compare-local | Static comparisons, one-city OSM facility list | compare + local | later |
| play | games | Board games and puzzles | games + puzzles | exists |
| play | quizzes | Trivia, twenty-questions | quizzes | exists |
| play | media | Video channel links, open-license music, podcast links | video + audio | link-out guide |
| community | comments | Giscus on posts | comments | build |
| community | forums | GitHub Discussions, answered questions, events | forums + q-and-a + events | link-out guide |
| community | feedback | Bug and idea forms to GitHub Issues | feedback | build |
| shop | buying-guides | Affiliate comparisons | buying-guides | build |
| shop | deals | Dated deal lists | deals | later |
| shop | stores | Links to stores, marketplaces, resale sites | stores + marketplaces | link-out guide |
| money | calculators | SIP, FD, PPF, income tax, GST (URL `/tools/money/`) | calculators | exists |
| money | tax | Income tax, GST, TDS explainers | tax | build |
| money | banking-cards | Cards (URL `/money/cards/`), FD and savings rates, loans | cards + banking + loans | exists (cards) |
| money | invest-insure | Investing basics, insurance basics; education only | invest-learn + insurance | exists |
| health | calculators | BMI, BMR, TDEE, due date (URL `/tools/health/`) | calculators | build |
| health | fitness-food | Exercise and nutrition basics | fitness + nutrition | later |
| health | conditions | Sourced explainers with review dates | conditions | later |
| health | services | Official helplines and hospital links | services | link-out guide |
| civic | schemes | Scheme guides with official links | schemes | build |
| civic | documents | PAN, Aadhaar, passport checklists | documents | build |
| civic | rights-elections | RTI, consumer rights, grievance channels, voter guides | rights + elections | later |
| civic | local | State and district portal links | local | link-out guide |
| causes | give | Registered charity links, safe giving, 80G basics | charities + donate | link-out guide |
| causes | volunteer | Volunteering links | volunteer | later |
| causes | support-oriz | Donations to oriz (UPI QR, GitHub Sponsors) | support-oriz | build |
| travel | holidays-festivals | Holidays and long weekends by state, festival guides | holidays + festivals | build |
| travel | destinations | Destination guides, packing lists | destinations + packing | later |
| travel | transport | Links to official rail, air and bus sites | transport | link-out guide |
| work | careers | Career guides, interview prep, resume guides | careers + resumes | build |
| work | jobs | Links to official job portals | jobs | link-out guide |
| work | business | Small business and freelancing basics | business + freelance | later |
| me | profile | Public bio, skills, social links | profile + links | build |
| me | projects | Repo and package list from the GitHub API at build time | projects | build |
| me | account | Signed-in dashboard: saved items, history, sync | account | build |

Dropped: `shop/manage` is `skip` (it is not buying help). `find/classifieds` stays `skip`.
The resume builder is a tool at `/tools/documents/resume/`. `work/careers` cross-links to it; it is not a work sub.

### 10.1 Calculator owners

| Calculators | URL | Owner repo |
| --- | --- | --- |
| General and converters | `/tools/calculators/`, `/tools/converters/` | `oriz-tools-calculators` |
| Money | `/tools/money/` | `oriz-money-calculators` (code in `oriz-money` today) |
| Health | `/tools/health/` | `oriz-health-calculators` |
| Markets | `/tools/markets/` | `oriz-data-markets` (was `oriz-markets`) |

The `/tools/` home lists all four. Each owner repo builds and deploys its own path.

### 10.2 Totals

| Count | Value |
| --- | --- |
| Categories | 16 |
| Merged subcategories | 54 |
| Per category | 3 or 4 (within the 3 to 5 target) |
| Status `exists` | 13 |
| Status `build` | 18 |
| Status `link-out guide` | 11 |
| Status `later` | 12 |

Counts come from the table above (13 + 18 + 11 + 12 = 54). Recount if a row changes.

## 11. Sources

- `../plan.md` (current plan).
- Private research notes, not in this repo. The facts used from them are the tagged rows in sections 6 and 10 and the fork licenses in PRD 02 to 04. Public readers should treat those tags as unchecked until a public link is added.
