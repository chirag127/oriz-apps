# oriz.in plan: categories, architecture and roadmap

Draft for owner review. Written 2026-12-11. Nothing in this plan is built yet unless its status says `exists`.

Evidence tags:

- [VERIFIED]: checked on an official page or in the repo files.
- [LIKELY]: from a search summary or a single source, not checked on the official page.
- [GUESS]: a judgment call by the planner.

## 1. Goal and rules

### Goal

oriz.in becomes one family of websites, sorted into 15 standard categories.
Every category keeps the normal meaning of its website type.
Each category is its own site, with its own repo, build and deploy.

### Hard rules

- Money: ₹0 only , no paid plan, no trial, no further i have 3 domains alreayd and al domain purchase. If a free limit is near, stop and tell the owner. this is only for the development and operation of oriz.in sites. the customers and user of the oriz.in sites are not banned from paying thye can pay nad we may have the plans like the google have but most of the things are free like google provide most thing for free.
- Open source: every repo is public, with an no-license to use and deploy policy.
- Earnings: ads and affiliate links plus voluntary donations and sponsorships. Subscriptions can be accepted as well, but subscription and membership management, checkout or payment gateway is allowed.
- Responsive: every page works on a phone first, then on a desktop.
- PWA: every site is installable. Serwist builds the service worker.
- Audience: India. 84% of visitors are on phones.
- Scale: about 3,000 to 10,000 monthly users in total. This is the owner's estimate, not a measured number.
- Reuse: fork and adapt open-source projects where the license allows commercial use.
- Link-out is fine: a section can be a guide that links to other sites instead of built software.
- Swappable: every outside service sits behind an adapter, so it can be replaced later.

### URL rules

- Tools: `/tools/<category>/<tool>/`, for example `/tools/text/word-counter/`.
- Blogs: `/read/blog/<hub>/<post>/`, for example `/read/blog/tax/<post>/`.
- Everything else: `/<category>/<sub>/<item>/`.
- Every internal link ends with `/`.

### Repo naming rules

- Level 1 (category): `oriz-<cat>`, for example `oriz-civic`.
- Level 2 (subcategory): `oriz-<cat>-<sub>`, for example `oriz-civic-data`.
- Level 3 (item group): `oriz-<cat>-<sub>-<subsub>`, for example `oriz-read-blog-tax`.
- Repos connect as umbrella repos with Git submodules.
- Levels 1 and 2 are created in phase 3. A level 3 repo is created when it gets its first page.

## 2. The categories

There are **15** top-level categories. The owner merged online shopping and marketplaces into `shop`.

| #   | Name      | URL           | Standard website type       | What it does                                         |
| --- | --------- | ------------- | --------------------------- | ---------------------------------------------------- |
| 1   | read      | `/read/`      | Blog, news, wiki, media     | Articles, guides and reading lists                   |
| 2   | play      | `/play/`      | Games and entertainment     | Browser games, puzzles and quizzes                   |
| 3   | find      | `/find/`      | Search, directory, listings | Search across oriz.in and curated link directories   |
| 4   | tools     | `/tools/`     | Online tools and utilities  | Browser-only tools and calculators                   |
| 5   | apps      | `/apps/`      | App store and downloads     | Catalog of installable apps, extensions and releases |
| 6   | shop      | `/shop/`      | Shopping and marketplaces   | Affiliate comparison guides and links to stores      |
| 7   | community | `/community/` | Forum and social            | Comments, discussions and feedback                   |
| 8   | learn     | `/learn/`     | Education and e-learning    | Study tools, exam prep and course directories        |
| 9   | money     | `/money/`     | Personal finance portal     | Cards, rates, schemes and money explainers           |
| 10  | health    | `/health/`    | Health information          | Health explainers and links to official services     |
| 11  | civic     | `/civic/`     | Government and public data  | Public-service guides and India in numbers           |
| 12  | causes    | `/causes/`    | Nonprofit and charity       | Donation, volunteering and charity directories       |
| 13  | about     | `/about/`     | Company and legal pages     | About, contact, legal, grievance and help            |
| 14  | travel    | `/travel/`    | Travel and holidays         | Holiday calendars, trip planning and travel links    |
| 15  | me        | `/me/`        | User account and dashboard  | Sign-in, saved items, history and settings           |

**Open question (Q1):** keep 15 names, or add a 16th name for marketplaces? The recommended answer is to keep 15 and put marketplaces at `/shop/stores/`. See section 12.

### Status values

- `exists`: built and live today. The row names the current repo.
- `build`: build it in phase 3 or soon after.
- `link-out guide`: a static page that explains and links to other sites. No software of our own.
- `later`: create the repo now, build when there is a reason.
- `skip`: do not build. No repo.

### How to read the category tables

Each category section below has:

- what the category does, and where ads may go;
- a table of its level 2 subcategories;
- for each subcategory: what it does, 2 to 5 example level 3 items, URL, repo, status and a reusable open-source fork.

Fork licenses come from the fork shortlist research. Check each repo's `LICENSE` file before forking. [VERIFIED or LIKELY as marked in that research]

### Placement rules used in the tables [GUESS: planner choices]

- A level 1 repo is both the category home site and the umbrella for its level 2 repos. This is the same pattern as `oriz-root` today.
- A level 2 repo that is a link-out guide holds only a JSON link list. The level 1 site reads it at build time. It gets no Worker.
- A level 2 repo that is a real app has its own build and its own Worker.
- Code that already lives inside one app stays there until a split is worth it. Its new level 2 repo starts empty.

## 3. Category details

### 3.1 read

- Does: articles, blog hubs, reading lists and media links. Standard type: blog, news, wiki and media site.
- Level 1: `oriz-read` at `/read/`. Status: build (category home). Worker: `oriz-read`.
- Ads: Auto ads on blog posts, after the first paragraph. No ads on the newsletter sign-up page.

| Sub        | What it does                                                        | Level 3 examples                                | URL                 | Repo                                 | Status         | Fork                                                                 |
| ---------- | ------------------------------------------------------------------- | ----------------------------------------------- | ------------------- | ------------------------------------ | -------------- | -------------------------------------------------------------------- |
| blog       | The 16 blog hubs and the shared blog code                           | tax, invest, tech, health, travel (all 16 hubs) | `/read/blog/<hub>/` | `oriz-read-blog` (was `oriz-guides`) | exists         | none (own code)                                                      |
| news       | Link-only directory of news publishers. No copied headlines         | national, business, tech, Hindi                 | `/read/news/`       | `oriz-read-news`                     | link-out guide | `9d8dev/directory` (MIT) [LIKELY]                                    |
| wiki       | Short India reference pages with sources                            | glossary, states, public bodies                 | `/read/wiki/`       | `oriz-read-wiki`                     | later          | none; Wikimedia text is CC BY-SA                                     |
| video      | Links to the oriz YouTube channel and playlists                     | tools how-to, money basics, shorts              | `/read/video/`      | `oriz-read-video`                    | link-out guide | none                                                                 |
| podcasts   | Directory of Indian-language podcasts that links to publisher feeds | Hindi, money, tech                              | `/read/podcasts/`   | `oriz-read-podcasts`                 | later          | none; Podcast Index API allows commercial use [VERIFIED in research] |
| books      | Reading lists with affiliate links and free public-domain books     | exam books, money books, free classics          | `/read/books/`      | `oriz-read-books`                    | link-out guide | none                                                                 |
| newsletter | Weekly digest sign-up and archive on a free newsletter host         | weekly digest, archive                          | `/read/newsletter/` | `oriz-read-newsletter`               | link-out guide | none; beehiiv free plan                                              |

Level 3 rule: the 16 existing hub repos become `oriz-read-blog-<hub>`, for example `oriz-read-blog-tax`.

### 3.2 play

- Does: browser games, word games, quizzes and light fun. Standard type: games and entertainment site.
- Level 1: `oriz-play` at `/play/`. Status: exists (today's `oriz-play` app, already at `/play/`). Worker: `oriz-play`.
- Ads: between games on list pages only. Never next to a play or start button.

| Sub   | What it does                                              | Level 3 examples                        | URL            | Repo              | Status                       | Fork                                    |
| ----- | --------------------------------------------------------- | --------------------------------------- | -------------- | ----------------- | ---------------------------- | --------------------------------------- |
| games | Board and puzzle games                                    | 2048, sudoku, connect-four, tic-tac-toe | `/play/games/` | `oriz-play-games` | exists (code in `oriz-play`) | `gabrielecirulli/2048` (MIT) [VERIFIED] |
| words | Word and typing games                                     | daily-word, typing-test, riddles        | `/play/words/` | `oriz-play-words` | exists (code in `oriz-play`) | none; word lists need a license check   |
| quiz  | Quiz games                                                | trivia, twenty-questions                | `/play/quiz/`  | `oriz-play-quiz`  | exists (code in `oriz-play`) | `megafarad/barabara` (MIT) [VERIFIED]   |
| fun   | Story and name toys                                       | story-dice, characters                  | `/play/fun/`   | `oriz-play-fun`   | exists (code in `oriz-play`) | none                                    |
| music | Directory of open-license music that links to the creator | lo-fi, Indian classical, sound effects  | `/play/music/` | `oriz-play-music` | later (link-out guide)       | none; check each track license          |
| daily | Daily challenge and streaks, saved through the API        | daily puzzle, streaks, leaderboard      | `/play/daily/` | `oriz-play-daily` | later                        | none                                    |

Avoid `Hextris/Hextris`: it is GPL-3.0-or-later [VERIFIED in research].

### 3.3 find

- Does: search across all oriz.in sites and curated directories. Standard type: search engine, directory and listings site.
- Level 1: `oriz-find` at `/find/`. Status: build. Worker: `oriz-find`.
- Ads: one slot under results. Never inside the result list.

| Sub         | What it does                                           | Level 3 examples                          | URL             | Repo               | Status         | Fork                                                                |
| ----------- | ------------------------------------------------------ | ----------------------------------------- | --------------- | ------------------ | -------------- | ------------------------------------------------------------------- |
| search      | One search box over every oriz.in site                 | tools, guides, data                       | `/find/search/` | `oriz-find-search` | build          | Pagefind, already used by `oriz-text` [VERIFIED]                    |
| links       | Curated directory of useful Indian websites            | government, study, money                  | `/find/links/`  | `oriz-find-links`  | link-out guide | `9d8dev/directory`, `gijsverheijke/directorystarter` (MIT) [LIKELY] |
| local       | Public facilities in one city, from OpenStreetMap data | libraries, parks, public toilets          | `/find/local/`  | `oriz-find-local`  | later          | none; OSM attribution needed                                        |
| jobs        | Links to official job portals and exam notices         | central jobs, state jobs, apprenticeships | `/find/jobs/`   | `oriz-find-jobs`   | link-out guide | none                                                                |
| events      | Links to public event calendars                        | fairs, exams, festivals                   | `/find/events/` | `oriz-find-events` | later          | none                                                                |
| classifieds | Open user posting                                      | none                                      | none            | none               | skip           | none                                                                |

Classifieds are skipped. Open posting brings abuse, moderation and IT Rules duties [VERIFIED in research].

### 3.4 tools

- Does: browser-only tools and calculators. Files stay on the device. Standard type: online tools site.
- Level 1: `oriz-tools` at `/tools/`. It is today's `oriz-apps` umbrella, renamed. Status: exists (the `/tools/` page lives in `oriz-root` today). Worker: `oriz-tools`.
- Ads: manual slots below the tool and its explainer. Never on AI tool pages (rule in `oriz-text`).

| Sub       | What it does                  | Level 3 examples                                       | URL                 | Repo                                          | Status | Fork                                                                                   |
| --------- | ----------------------------- | ------------------------------------------------------ | ------------------- | --------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| text      | Text tools                    | word-counter, case-converter, text-diff, transliterate | `/tools/text/`      | `oriz-tools-text` (was `oriz-text`)           | exists | `iib0011/omni-tools` (MIT) [LIKELY]                                                    |
| images    | Image tools                   | compress, resize, passport-photo, qr                   | `/tools/images/`    | `oriz-tools-images` (was `oriz-images`)       | exists | `GoogleChromeLabs/squoosh` (Apache-2.0) [VERIFIED]                                     |
| documents | PDF, invoice and resume tools | pdf merge, pdf split, invoice, resume                  | `/tools/documents/` | `oriz-tools-documents` (was `oriz-documents`) | exists | `storytold/pdfcraft` (MIT or Apache-2.0) [VERIFIED], `pdf-lib` (MIT) [VERIFIED]        |
| dev-tools | Developer tools               | json, base64, jwt, regex, cron                         | `/tools/dev-tools/` | `oriz-tools-dev-tools` (was `oriz-dev-tools`) | exists | `gchq/CyberChef` (Apache-2.0) [VERIFIED]                                               |
| design    | Design tools                  | palette, contrast, gradient, favicon                   | `/tools/design/`    | `oriz-tools-design` (was `oriz-design`)       | exists | none                                                                                   |
| money     | Money calculators             | sip, emi, fd, ppf, income-tax, gst                     | `/tools/money/`     | `oriz-tools-money` (was `oriz-money`)         | exists | `Kabir5850/calctube` (MIT) [VERIFIED], port logic only                                 |
| markets   | Market and fund tools         | xirr, mf-overlap, expense-ratio, dividend-yield        | `/tools/markets/`   | `oriz-tools-markets` (was `oriz-markets`)     | exists | none                                                                                   |
| health    | Health calculators            | bmi, bmr, tdee, due-date, water                        | `/tools/health/`    | `oriz-tools-health`                           | build  | `Kabir5850/calctube` (MIT) [VERIFIED], `ExploitEngineer/bmi-calculator` (MIT) [LIKELY] |
| convert   | Unit and number converters    | acre-bigha, number-to-words, temperature, date         | `/tools/convert/`   | `oriz-tools-convert`                          | later  | `iib0011/omni-tools` (MIT) [LIKELY]                                                    |

Documents note: the earlier plan split documents into `/pdf/`, `/invoice/` and `/resume/` paths. One Worker takes one `assets.base_path` [VERIFIED in `wrangler.jsonc`]. So this plan keeps one path, `/tools/documents/`, with `/tools/documents/pdf/<tool>/` below it. This saves two Workers. [GUESS: planner choice]

Avoid `CorentinTh/it-tools` for forks: GPL-3.0 [LIKELY]. Avoid `BentoPDF`: AGPL-3.0 [VERIFIED].

### 3.5 apps

- Does: a catalog of things people can install: the oriz PWAs, extensions, Android wrappers and small workspace apps. Standard type: app store and downloads site.
- Level 1: `oriz-apps` at `/apps/`. A new repo, created after today's `oriz-apps` umbrella is renamed to `oriz-tools` (see Q6). Status: build. Worker: `oriz-apps`.
- Ads: on catalog pages only. Never next to an install or download button.

| Sub        | What it does                                                          | Level 3 examples                                          | URL                 | Repo                   | Status         | Fork                                                                            |
| ---------- | --------------------------------------------------------------------- | --------------------------------------------------------- | ------------------- | ---------------------- | -------------- | ------------------------------------------------------------------------------- |
| pwa        | How to install each oriz site as an app, per phone type               | install on Android, install on iPhone, install on desktop | `/apps/pwa/`        | `oriz-apps-pwa`        | build          | none                                                                            |
| android    | Android wrappers of the PWAs, with links to the store or release page | documents app, tools app                                  | `/apps/android/`    | `oriz-apps-android`    | later          | PWABuilder (used in `oriz-documents` today [VERIFIED])                          |
| extensions | Browser extensions, linked to the official extension stores           | text tools, qr                                            | `/apps/extensions/` | `oriz-apps-extensions` | later          | none                                                                            |
| desktop    | Desktop builds, linked to GitHub release pages                        | tools bundle                                              | `/apps/desktop/`    | `oriz-apps-desktop`    | later          | none                                                                            |
| workspace  | Local-first apps that store data on the device                        | notes, kanban, whiteboard                                 | `/apps/workspace/`  | `oriz-apps-workspace`  | later          | `excalidraw/excalidraw` (MIT) [VERIFIED], `taniarascia/takenote` (MIT) [LIKELY] |
| source     | List of every oriz repo, linked to GitHub                             | tools, guides, kit                                        | `/apps/source/`     | `oriz-apps-source`     | link-out guide | none                                                                            |
| api        | Docs for the public JSON data files                                   | datasets, holidays, rates                                 | `/apps/api/`        | `oriz-apps-api`        | later          | none                                                                            |

<!-- continue -->
