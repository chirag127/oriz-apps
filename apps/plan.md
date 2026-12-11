# oriz.in plan: categories, architecture and roadmap

Draft for owner review. Written 2026-12-11. Nothing here is built unless its status says `exists`.
This file is in a public repo. It holds no private data and no secrets.

Tags: `[VERIFIED]` checked on an official page or in repo files. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

## 1. Goal and rules

### Goal

oriz.in becomes one family of free websites in 16 standard categories, plus site pages.
Each category keeps the normal meaning of its website type, based on what the visitor does.
Delivery formats (PWA, extension, CLI, API, newsletter, video channel) are tags, not categories.

### Hard rules

- Money: ₹0 only. No card, no paid plan, no trial, no domain purchase. Near a free limit: stop and tell the owner.
- Open source: every repo is public with an open-source license.
- Earnings: ads, affiliate links and voluntary donations. No checkout, no payment gateway.
- Responsive and phone first. India audience, 84% on phones.
- PWA: every site is installable (Serwist).
- Scale: about 3,000 to 10,000 monthly users in total (owner estimate, not measured).
- Reuse open-source forks whose license allows commercial use.
- A section may be a link-out guide instead of built software.
- Every outside service sits behind a swappable adapter in the shared kit.
- Hosts: every static export deploys to Cloudflare Workers (static assets) and to Netlify Free as backup. Vercel is out: Hobby bans commercial use `[VERIFIED]`.

### URL rules

- Tools: `/tools/<category>/<tool>/`. Blogs: `/read/blog/<hub>/<post>/`. Others: `/<category>/<sub>/<item>/`.
- Site pages: `/about/`, `/about/contact/`, `/about/privacy/`, `/about/terms/`, `/about/grievance/`.
- Internal links end with `/`.

### Repo naming

- Level 1: `oriz-<cat>`. Level 2: `oriz-<cat>-<sub>`. Level 3: `oriz-<cat>-<sub>-<subsub>`.
- Umbrella repos with Git submodules. Levels 1 and 2 are created in phase 3. Level 3 when it gets its first page.

## 2. The 16 categories

Source: `website-types-taxonomy.md` (owner's 15 names, plus `work` and `data`, with `about` moved to site pages). The owner has not approved this yet. No official complete list of website types exists `[VERIFIED in that research]`.

| # | Name | URL | Standard type | What it does |
| --- | --- | --- | --- | --- |
| 1 | read | `/read/` | Blog, news, wiki, reviews | Articles, guides, reference, newsletter |
| 2 | learn | `/learn/` | E-learning | Courses, exams, practice, languages, study |
| 3 | tools | `/tools/` | Single-task utilities | Browser-only tools and calculators |
| 4 | apps | `/apps/` | Repeat-use software | Notes, whiteboard, AI, extensions, CLIs |
| 5 | data | `/data/` | Datasets and APIs | India in numbers, datasets, JSON APIs, dashboards |
| 6 | find | `/find/` | Search and directory | Site search, directories, compare, local |
| 7 | play | `/play/` | Games and media | Games, puzzles, quizzes, video and audio links |
| 8 | community | `/community/` | Forum and social | Comments, forums, Q&A, events |
| 9 | shop | `/shop/` | Shopping and marketplaces | Affiliate buying guides, deals, store links |
| 10 | money | `/money/` | Personal finance | Tax, banking, cards, invest-learn, insurance, loans |
| 11 | health | `/health/` | Health information | Calculators, fitness, nutrition, explainers |
| 12 | civic | `/civic/` | Public services | Independent guides to schemes, documents, rights |
| 13 | causes | `/causes/` | Nonprofit | Verified charity links, volunteering, campaigns |
| 14 | travel | `/travel/` | Travel | Holidays by state, destinations, transport, packing |
| 15 | work | `/work/` | Jobs and business | Careers, resumes, freelancing, business |
| 16 | me | `/me/` | Profile and account | Public profile, projects, plus the signed-in dashboard |

Site pages (in `oriz-root`, not a category): about, contact, privacy, terms, grievance, advertise, help, settings.

Open questions on this list: Q1 to Q5 in section 10. Q5 is the earlier question: keep marketplaces in `shop` or add a separate name.

### Status values

`exists` (live today, current repo named), `build` (phase 3 or soon after), `link-out guide` (static page of links, no own software), `later` (repo now, build when useful), `skip` (no repo).

### Placement rules `[GUESS]`

- A level 1 repo is the category home site and the umbrella for its level 2 repos.
- A link-out level 2 repo holds only a JSON link list. The level 1 site reads it at build time. No Worker.
- A level 2 repo that is a real app has its own build and Worker.
- Code already inside one app stays there until a split pays off.

## 3. Category details

Check each fork's `LICENSE` file before forking.

### 3.1 read

- Does: publishes information. Level 1 `oriz-read`, `/read/`, `build`, Worker `oriz-read`.
- Ads: Auto ads in posts after the first paragraph.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| blog | 16 blog hubs and shared blog code | tax, invest, tech, health | `/read/blog/` | `oriz-read-blog` (was `oriz-guides`) | exists | own code |
| news | Link-only publisher directory, no copied headlines | national, business, Hindi | `/read/news/` | `oriz-read-news` | link-out guide | `9d8dev/directory` (MIT) `[LIKELY]` |
| guides | How-to and explainers | how-to, checklists | `/read/guides/` | `oriz-read-guides` | later | none |
| reference | Sourced India reference | glossary, FAQ, wiki | `/read/reference/` | `oriz-read-reference` | later | Wikimedia text is CC BY-SA |
| reviews | Independent reviews | software, books | `/read/reviews/` | `oriz-read-reviews` | later | none |
| newsletter | Digest sign-up and archive | weekly digest | `/read/newsletter/` | `oriz-read-newsletter` | link-out guide | beehiiv free, 2,500 subscribers `[VERIFIED]` |

Level 3: the 16 hub repos become `oriz-read-blog-<hub>`.

### 3.2 learn

- Does: structured learning. Level 1 `oriz-learn`, `/learn/`, `exists` (from `oriz-learning`), Worker `oriz-learn`.
- Ads: below study tools. Never ads with NCERT e-content `[VERIFIED]`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| courses | Directory of free courses | SWAYAM, NPTEL links | `/learn/courses/` | `oriz-learn-courses` | link-out guide | `9d8dev/directory` `[LIKELY]` |
| exams | Original prep, syllabus checklists | JEE, NEET, UPSC, SSC | `/learn/exams/` | `oriz-learn-exams` | build | none |
| practice | Quizzes, mock tests, flashcards | flashcards, mock-tests | `/learn/practice/` | `oriz-learn-practice` | exists (in `oriz-learning`) | `megafarad/barabara` (MIT) `[VERIFIED]` |
| languages | Indian-language practice | Hindi, English | `/learn/languages/` | `oriz-learn-languages` | later | none |
| study | Timers, grades, explainers, AI tutor | timer, grades, ncert companion | `/learn/study/` | `oriz-learn-study` | exists (in `oriz-learning`) | none |

### 3.3 tools

- Does: single-task browser tools; files stay on the device. Level 1 `oriz-tools` (today's `oriz-apps` umbrella renamed), `/tools/`, `exists`, Worker `oriz-tools`.
- Ads: below the tool and its explainer. Never on AI tool pages `[VERIFIED repo rule]`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| text | Text tools | word-counter, text-diff | `/tools/text/` | `oriz-tools-text` (was `oriz-text`) | exists | `iib0011/omni-tools` (MIT) `[LIKELY]` |
| images | Image tools | compress, passport-photo, qr | `/tools/images/` | `oriz-tools-images` (was `oriz-images`) | exists | `squoosh` (Apache-2.0) `[VERIFIED]` |
| documents | PDF, invoice, resume | pdf/merge, invoice | `/tools/documents/` | `oriz-tools-documents` (was `oriz-documents`) | exists | `pdfcraft`, `pdf-lib` (MIT) `[VERIFIED]` |
| dev-tools | Developer tools | json, jwt, regex | `/tools/dev-tools/` | `oriz-tools-dev-tools` (was `oriz-dev-tools`) | exists | `CyberChef` (Apache-2.0) `[VERIFIED]` |
| design | Design tools | palette, contrast | `/tools/design/` | `oriz-tools-design` (was `oriz-design`) | exists | none |
| calculators | General calculators | percentage, age | `/tools/calculators/` | `oriz-tools-calculators` | later | `omni-tools` `[LIKELY]` |
| converters | Units and numbers | acre-bigha, number-to-words | `/tools/converters/` | `oriz-tools-converters` | build | `omni-tools` `[LIKELY]` |
| seo | Static SEO checks | serp-preview, robots-check | `/tools/seo/` | `oriz-tools-seo` | later | none |

Sub names follow grill answer 2 ("use current app names"). Money, markets and health calculators sit in their own categories (3.10, 3.5, 3.11) but keep `/tools/<cat>/` URLs. Avoid `it-tools` (GPL-3.0 `[LIKELY]`) and BentoPDF (AGPL-3.0 `[VERIFIED]`).
Documents: one Worker takes one `assets.base_path` `[VERIFIED in wrangler.jsonc]`, so one path `/tools/documents/` replaces root `/pdf/`, `/invoice/`, `/resume/` `[GUESS]`.

### 3.4 apps

- Does: repeat-use software. Level 1 `oriz-apps` at `/apps/` (new repo, after the umbrella rename, Q6), `build`, Worker `oriz-apps`.
- Ads: catalog pages only. Never next to install buttons.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| productivity | Local-first tasks | kanban, todo, pomodoro | `/apps/productivity/` | `oriz-apps-productivity` | later | `mtrong100/Kanban-Board` (MIT) `[LIKELY]` |
| notes | Offline notes | markdown-notes | `/apps/notes/` | `oriz-apps-notes` | later | `taniarascia/takenote` (MIT) `[LIKELY]` |
| whiteboard | Diagrams | sketchpad | `/apps/whiteboard/` | `oriz-apps-whiteboard` | later | `excalidraw` (MIT) `[VERIFIED]` |
| ai | Browser AI with user keys | chat, prompt-lab | `/apps/ai/` | `oriz-apps-ai` | later | `@chirag127/oz-ai` (own) |
| extensions | Extensions, linked to stores | Chrome, VS Code | `/apps/extensions/` | `oriz-apps-extensions` | link-out guide | none |
| cli | CLIs, linked to releases | npm packages | `/apps/cli/` | `oriz-apps-cli` | link-out guide | none |
| install | How to install each PWA | Android, iPhone, desktop | `/apps/install/` | `oriz-apps-install` | build | PWABuilder `[VERIFIED in oriz-documents]` |

### 3.5 data

- Does: datasets, APIs, dashboards. Level 1 `oriz-data`, `/data/`, `exists` (`/data/` in `oriz-root` today), Worker `oriz-data`.
- Ads: below charts. Every page shows source, license and date.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| india | India in numbers | districts, mandi | `/data/india/` | `oriz-data-india` | build | `observablehq/framework` (ISC) `[VERIFIED]` or ECharts |
| markets | Market and fund tools (URLs stay `/tools/markets/`) | xirr, mf-overlap, ipo | `/tools/markets/` | `oriz-data-markets` (was `oriz-markets`) | exists | own code |
| datasets | Dataset directory | data.gov.in, MoSPI | `/data/datasets/` | `oriz-data-datasets` | exists (in `oriz-root`) | none |
| apis | Public JSON files, MCP docs | holidays.json | `/data/apis/` | `oriz-data-apis` | later | none |
| dashboards | Dated visual explainers | inflation | `/data/dashboards/` | `oriz-data-dashboards` | later | `evidence-dev/evidence` (MIT) `[LIKELY]` |

Refresh: daily GitHub Actions snapshot (owner decision).

### 3.6 find

- Does: search and discovery. Level 1 `oriz-find`, `/find/`, `build`, Worker `oriz-find`.
- Ads: one slot under results.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| search | One search over all sites | tools, guides | `/find/search/` | `oriz-find-search` | build | Pagefind `[VERIFIED in oriz-text]` |
| directories | Curated Indian sites | gov, study | `/find/directories/` | `oriz-find-directories` | link-out guide | `9d8dev/directory` `[LIKELY]` |
| compare | Static comparisons | phones, plans | `/find/compare/` | `oriz-find-compare` | later | `1ewis96/1ewis` (MIT) `[LIKELY]` |
| local | One-city facility list from OSM | libraries, parks | `/find/local/` | `oriz-find-local` | later | none; OSM attribution |
| classifieds | Open posting | none | none | none | skip | abuse and IT Rules duties `[VERIFIED]` |

### 3.7 play

- Does: games and media. Level 1 `oriz-play`, `/play/`, `exists` (today's `oriz-play`), Worker `oriz-play`.
- Ads: list pages only, never next to Play buttons `[VERIFIED AdSense rule]`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| games | Board games | 2048, connect-four | `/play/games/` | `oriz-play-games` | exists (in `oriz-play`) | `2048` (MIT) `[VERIFIED]` |
| puzzles | Puzzles and words | sudoku, daily-word, riddles | `/play/puzzles/` | `oriz-play-puzzles` | exists (in `oriz-play`) | word lists need license check |
| quizzes | Quiz games | trivia, twenty-questions | `/play/quizzes/` | `oriz-play-quizzes` | exists (in `oriz-play`) | `barabara` (MIT) `[VERIFIED]` |
| video | YouTube channel links | how-to, shorts | `/play/video/` | `oriz-play-video` | link-out guide | none |
| audio | Open-license music, podcast links | Hindi podcasts | `/play/audio/` | `oriz-play-audio` | later | Podcast Index API `[VERIFIED in research]` |

Avoid Hextris (GPL-3.0 `[VERIFIED]`).

### 3.8 community

- Does: people talk. Level 1 `oriz-community`, `/community/`, `build`, Worker: none at first (Giscus is a script).
- Ads: none on moderation or grievance pages.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| comments | Giscus on posts | per-hub threads | in posts | `oriz-community-comments` | build | Giscus `[VERIFIED]` |
| forums | GitHub Discussions, linked | ideas, help | `/community/forums/` | `oriz-community-forums` | link-out guide | GitHub Discussions |
| q-and-a | Answered questions | tools FAQ | `/community/q-and-a/` | `oriz-community-q-and-a` | later | none |
| events | Online meetups, linked | launches | `/community/events/` | `oriz-community-events` | later | none |
| feedback | Bug and idea forms to GitHub Issues | bug, idea | `/community/feedback/` | `oriz-community-feedback` | build | none |

### 3.9 shop

- Does: buying help only: affiliate guides and links to stores. No cart, no checkout, no gateway. Level 1 `oriz-shop`, `/shop/`, `build`, Worker `oriz-shop`.
- Ads: affiliate links carry a visible label next to every button `[LIKELY ASCI]`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| buying-guides | Affiliate comparisons | phones, laptops, books | `/shop/buying-guides/` | `oriz-shop-buying-guides` | build | `thefrontkit/nextjs-ecommerce-starter` (MIT) `[LIKELY]`, cart removed |
| deals | Dated deal lists | sale calendars | `/shop/deals/` | `oriz-shop-deals` | later | none |
| stores | Links to stores | Amazon, Flipkart | `/shop/stores/` | `oriz-shop-stores` | link-out guide | none |
| marketplaces | Links to classifieds and resale | OLX, Meesho | `/shop/marketplaces/` | `oriz-shop-marketplaces` | link-out guide | none |

### 3.10 money

- Does: personal finance education. Level 1 `oriz-money`, `/money/`, `exists` (today's `oriz-money` app; calculator URLs move to `/tools/money/`), Worker `oriz-money`.
- Ads: finance RPM is highest `[LIKELY]`. Never buy/sell calls (SEBI, section 8).

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| calculators | Money calculators | sip, fd, ppf, income-tax, gst | `/tools/money/` | `oriz-money-calculators` (code in `oriz-money`) | exists | `Kabir5850/calctube` (MIT) `[VERIFIED]` |
| tax | Tax explainers | income tax, GST, TDS | `/money/tax/` | `oriz-money-tax` | build | none |
| cards | Credit card compare (from `oriz-cards`) | compare, lounge, rewards | `/money/cards/` | `oriz-money-cards` (was `oriz-cards`) | exists | own code |
| banking | Rates and accounts | FD rates, savings | `/money/banking/` | `oriz-money-banking` | later | none |
| invest-learn | Investing basics, no advice | glossary, risk-profile | `/money/invest-learn/` | `oriz-money-invest-learn` | exists (in `oriz-money`) | none |
| insurance | Insurance basics | term, health | `/money/insurance/` | `oriz-money-insurance` | later | none |
| loans | Loan explainers | emi, prepayment | `/money/loans/` | `oriz-money-loans` | later | none |

### 3.11 health

- Does: health information, not advice. Level 1 `oriz-health`, `/health/`, `build`, Worker `oriz-health`.
- Every page: "General information, not diagnosis or treatment" notice, sources and review date.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| calculators | Health calculators | bmi, bmr, tdee, due-date | `/tools/health/` | `oriz-health-calculators` | build | `calctube` (MIT) `[VERIFIED]` |
| fitness | Exercise basics | walking, yoga | `/health/fitness/` | `oriz-health-fitness` | later | none |
| nutrition | Food basics | calories, protein | `/health/nutrition/` | `oriz-health-nutrition` | later | none |
| conditions | Sourced explainers | diabetes, BP | `/health/conditions/` | `oriz-health-conditions` | later | none |
| services | Links to official services | helplines, hospitals | `/health/services/` | `oriz-health-services` | link-out guide | none |

### 3.12 civic

- Does: independent guides to public services. Level 1 `oriz-civic`, `/civic/`, `build`, Worker `oriz-civic`.
- Must never look official (section 8).

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| schemes | Scheme guides with official links | PM-Kisan, pensions | `/civic/schemes/` | `oriz-civic-schemes` | build | none |
| documents | Document checklists | PAN, Aadhaar, passport | `/civic/documents/` | `oriz-civic-documents` | build | none |
| rights | Rights and grievance channels | RTI, consumer | `/civic/rights/` | `oriz-civic-rights` | later | none |
| elections | Voter guides | voter ID, booth links | `/civic/elections/` | `oriz-civic-elections` | later | none |
| local | State and district links | state portals | `/civic/local/` | `oriz-civic-local` | link-out guide | none |

### 3.13 causes

- Does: giving and volunteering. Level 1 `oriz-causes`, `/causes/`, `later`, no Worker at first.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| charities | Links to registered charities | education, health | `/causes/charities/` | `oriz-causes-charities` | link-out guide | none |
| donate | How to give safely | 80G basics | `/causes/donate/` | `oriz-causes-donate` | link-out guide | none |
| volunteer | Volunteering links | NSS, online | `/causes/volunteer/` | `oriz-causes-volunteer` | later | none |
| support-oriz | Donations to oriz (UPI QR, GitHub Sponsors) | sponsors | `/causes/support-oriz/` | `oriz-causes-support-oriz` | build | none |

### 3.14 travel

- Does: trips and holidays, static only, no live data. Level 1 `oriz-travel`, `/travel/`, `build`, Worker `oriz-travel`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| holidays | Holidays and long weekends by state | 2027 calendar | `/travel/holidays/` | `oriz-travel-holidays` | build | `india-holidays` npm (MIT) `[LIKELY]` |
| destinations | Destination guides | hill stations | `/travel/destinations/` | `oriz-travel-destinations` | later | none |
| transport | Links to official rail, air, bus | IRCTC links | `/travel/transport/` | `oriz-travel-transport` | link-out guide | no IRCTC scraping `[VERIFIED terms]` |
| packing | Packing lists | monsoon, trek | `/travel/packing/` | `oriz-travel-packing` | later | `virpo/all-packed` (MIT) `[LIKELY]` |
| festivals | Festival guides | Diwali, Pongal | `/travel/festivals/` | `oriz-travel-festivals` | later | `calendar-bharat` is CC BY-SA |

### 3.15 work

- Does: jobs and business help. Level 1 `oriz-work`, `/work/`, `build`, Worker `oriz-work`.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| careers | Career guides | salaries basics, paths | `/work/careers/` | `oriz-work-careers` | build | none |
| resumes | Resume builder (code in `oriz-documents`) | builder, templates | `/tools/documents/resume/` | `oriz-work-resumes` | exists | own code |
| jobs | Links to official job portals | central, state | `/work/jobs/` | `oriz-work-jobs` | link-out guide | none |
| freelance | Freelancing basics | invoices, GST basics | `/work/freelance/` | `oriz-work-freelance` | later | none |
| business | Small business guides | Udyam, registration | `/work/business/` | `oriz-work-business` | later | none |

### 3.16 me

- Does: the owner's public profile, plus the signed-in user area. Level 1 `oriz-me`, `/me/`, `build`, Worker `oriz-me`.
- No salary, family, phone or city on any page.

| Sub | What it does | Level 3 examples | URL | Repo | Status | Fork |
| --- | --- | --- | --- | --- | --- | --- |
| profile | Public profile | bio, skills | `/me/profile/` | `oriz-me-profile` | build | none |
| projects | Repo and package list | repos, npm | `/me/projects/` | `oriz-me-projects` | build | GitHub API at build time |
| links | Social links | YouTube, GitHub | `/me/links/` | `oriz-me-links` | link-out guide | none |
| account | Signed-in dashboard: saved items, sync | saved, history | `/me/account/` | `oriz-me-account` | build | `@chirag127/auth`, `sync` (own) |

## 4. Mapping of today's sites

### 10 apps

| Today | Path today | New slot | New path | Redirect |
| --- | --- | --- | --- | --- |
| `oriz-text` | `/text/` | tools/text | `/tools/text/` | `/text/*` to `/tools/text/*` |
| `oriz-images` | `/images/` | tools/images | `/tools/images/` | subpath |
| `oriz-documents` | `/pdf/`, `/invoice/`, `/resume/` | tools/documents | `/tools/documents/<x>/` | 3 subpath items |
| `oriz-dev-tools` | `/dev-tools/` | tools/dev-tools | `/tools/dev-tools/` | subpath |
| `oriz-design` | `/design/` | tools/design | `/tools/design/` | subpath |
| `oriz-money` | `/money/` | money (calculators) | `/tools/money/` | subpath; `/money/` then becomes the category home |
| `oriz-markets` | `/markets/` | data/markets | `/tools/markets/` | subpath |
| `oriz-cards` | `/cards/` | money/cards | `/money/cards/` | subpath |
| `oriz-learning` | `/learning/` | learn | `/learn/` | subpath |
| `oriz-play` | `/play/` | play | `/play/` | none |

### 16 blog hubs

All move from `/blog/<hub>/` to `/read/blog/<hub>/`; repos become `oriz-read-blog-<hub>`. One subpath redirect `/blog/*` to `/read/blog/*` covers them. Hubs and file counts today `[VERIFIED git ls-files content]`: ai 43, banking 34, business 31, careers 45, family 55, food 59, gov 37, health 61, home 65, invest 92, learn 38, leisure 58, style 56, tax 38, tech 69, travel 62.

Topic links (cross-links, not moves): banking, invest, tax to money; health to health; travel to travel; gov to civic; careers, business to work; learn to learn.

### Redirect budget

Cloudflare Bulk Redirects Free: 15 rules, 5 lists, 10,000 URLs `[LIKELY, Sonar of official docs]`. About 13 subpath items above, plus the 104 old tool rows. Write every row straight to the final URL; no chains `[VERIFIED rule]`.

## 5. Architecture

- Next.js 16 static export (`output: 'export'`, `trailingSlash: true`) by default `[VERIFIED in repos]`. A server build only for an app that needs it.
- Public JSON lives in GitHub repos and is read at build time. Daily GitHub Actions refresh.
- Private or live data: one small Hono API on a Cloudflare Worker (`oriz-api`) with Turso. Hono runs the same app on Workers and Node with a different entry file `[LIKELY, hono.dev]`. Turso Free: 100 databases, 5 GB, 500M rows read and 10M written per month, no card `[LIKELY]`.
- Shared kit adapters (`oriz-kit`): auth (Firebase Auth today), database (Turso), storage, email, payments (empty stub). Apps import ports, never SDKs.
- PWA: Serwist 9.6.0, already in `oriz-text` `[VERIFIED]`. Test one build per new site.
- Move to VPS or EC2 later: static `out/` folders go to any web server; the Hono API runs on Node; Turso is SQLite, so libSQL can self-host `[LIKELY]`.
- Backup host: Netlify Free, commercial use allowed, no card, 300 credits per month with a hard stop; a production deploy costs 15 credits `[LIKELY, Sonar of netlify docs]`. That is about 20 deploys a month, so deploy to Netlify only from a weekly job `[GUESS]`.

### Framework choice (Q7)

Measured today: home build 24 HTML pages, 261 files (about 11 per page) `[VERIFIED]`. Limit 20,000 files per Worker version `[VERIFIED]`.

- Option A, Next.js everywhere (recommended). Pros: one stack, the kit (auth, sync, AI widget) works as is. Cons: about 11 files per page; a 1,000-post hub nears 11,000 files.
- Option B, Astro for read hubs and content sites. Pros: about 1 file per page, little JS `[LIKELY]`. Cons: rewrite kit React parts as islands, two stacks to keep.
- Recommended: A now; split a hub into two Workers if it passes 15,000 files; revisit B only then.

### Members-only articles (later phase, Q8)

- Hiding text behind sign-in on a static site is not secure: the full article is in the HTML.
- A real paywall needs a server check: a Worker that serves locked posts only to members, Astro SSR, or a Next.js server build.
- Fees: Razorpay subscriptions 2% per sale, Ko-fi memberships 5%, Patreon 10% `[LIKELY]`. Only per-sale fees fit the ₹0 rule.
- AdSense and Firebase Auth work with either framework.

## 6. Repos, Workers and free limits

- Level 1 repos: 16. Level 2 repos: 84 (85 table rows, minus 1 `skip`). Level 3: later.
- Workers today: 28 (home, 10 apps, 16 hubs, auth template not deployed: 27 deployed) `[VERIFIED wrangler files]`.
- Workers planned: 1 home + 13 category sites + about 8 app sub-sites + 16 hubs + 1 API = about 39. Under the owner's 50 and Cloudflare's 100 `[VERIFIED limit]`.
- Free limits: 100,000 Worker requests per day shared; static asset requests free and unlimited; 20,000 files per version; 25 MiB per file `[VERIFIED]`.

## 7. Earnings and SEO

- AdSense: no traffic minimum `[VERIFIED]`. Manual slots on tools, Auto ads on posts. No ads next to buttons, no AI pages, reserve slot height.
- Affiliates: EarnKaro and Cuelinks for cards; Amazon.in through them `[VERIFIED rates in earn research]`. Label every link.
- Donations: UPI QR, GitHub Sponsors (0% fee) `[VERIFIED]`.
- SEO: build-time sitemaps; Search Console domain property; Bing import; IndexNow from CI reaches Bing and Yandex, not Google `[VERIFIED indexnow.org]`.

## 8. Legal guardrails

- Money: education only. No buy/sell calls, model portfolios or return promises (SEBI) `[VERIFIED in research]`.
- Health: disclaimer, sources, review dates; no diagnosis.
- Civic: "Independent guide, not a government website." No emblems or official look `[VERIFIED]`.
- Comments: Giscus. Grievance officer at <grievance@oriz.in>; acknowledge in 24 h, resolve in 7 days `[LIKELY]`.
- Data: data.gov.in under GODL with attribution `[VERIFIED]`. Do not copy NCERT or OpenStax (non-commercial) `[VERIFIED]`.

## 9. Roadmap

1. Sign-in. Done when: Google sign-in and sync work on one live site and `/me/account/`.
2. The 111-answer build. Done when: every grill answer is marked done with evidence.
3. Category restructure. Done when: 16 level 1 and 84 level 2 repos exist, redirects pass a link check, and the Worker count is under 50.
4. Later: members-only articles, level 3 repos.

## 10. Open questions (form-ready)

1. Add `work` and `data`? A. Yes (recommended). B. Only data. C. Neither.
2. Move `about` to site pages? A. Yes (recommended). B. Keep as category.
3. Video and audio? A. Keep in play (recommended). B. Split into watch and listen.
4. Name? A. read (recommended). B. content.
5. Marketplaces? A. Inside shop (recommended). B. Separate 17th name.
6. Rename the `oriz-apps` umbrella to `oriz-tools`? A. Yes (recommended). B. Keep the name.
7. Framework? A. Next.js everywhere (recommended). B. Astro for read hubs. C. Decide at 15,000 files.
8. Members-only articles? A. Later phase, Worker check (recommended). B. Never. C. Now.
9. Money calculators URL? A. `/tools/money/` (recommended). B. `/money/calculators/`.
10. Netlify backup deploys? A. Weekly (recommended). B. Every push. C. Manual.
11. Create empty `later` repos now? A. Yes (recommended). B. Only `build` repos.
12. Documents paths? A. One `/tools/documents/` (recommended). B. Three Workers.
13. `me` scope? A. Profile plus account (recommended). B. Profile only.

## 11. Sources

- Research files (local, not in repo): `website-types-taxonomy.md`, `website-categories-answers.md`, `website-categories-free-ad-research.md`, `oss-forks-by-category.md`, `portable-architecture-deep-research.md`, `earn-research.md`, `seo-research.md`, `url-structure-deep-research.md`.
- <https://developers.cloudflare.com/workers/platform/limits/>
- <https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/>
- <https://developers.cloudflare.com/rules/url-forwarding/>
- <https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/>
- <https://turso.tech/pricing>
- <https://hono.dev/docs/getting-started/basic>
- <https://www.data.gov.in/sites/default/files/NDSAP_OpenDataLicense.pdf>
- <https://help.openstax.org/s/article/Licensing-information-of-OpenStax-textbooks>
- <https://www.indexnow.org/faq.html>
- <https://support.google.com/adsense/answer/1346295>
