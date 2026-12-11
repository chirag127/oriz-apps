# PRD 01: read, learn and work

Status: draft for owner review. Source plan: `../plan.md`. Date: 2026-12-11.

Shared rules for all three categories:

- Cost is ₹0. No card, no paid plan, no domain purchase.
- Stack: Next.js 16 static export. Public JSON lives in GitHub and is read at build time. Live or private data goes through the shared Hono API on a Worker (`oriz-api`) with Turso. Adapters stay swappable.
- PWA: Serwist. Backup host: Netlify, weekly.
- Repos: level 1 `oriz-<cat>`, level 2 `oriz-<cat>-<sub>`.
- Every site has the site pages listed in `00-overview.md` section 7.1 (the disclaimer is part of `/about/disclosure/`).
- Each category has 3 to 5 broad subcategories. Small ones are merged in, as the owner asked.

## 1. Merge summary

The merged list is in `00-overview.md` section 10 (the only master table). In short: read has blog, guides, reviews, newsletter; learn has courses (with languages), exams, practice, study; work has careers (with resume guides), jobs, business (with freelance).
`plan.md` sections 3.1, 3.2 and 3.15 have 6, 5 and 5 rows for these three categories (part of its 85 rows).
The news link directory lives only in `find/directories` (PRD 03), not in read.

## 2. Shared page types

Every subcategory is built from these page types.

| Page type | Purpose | Data | Ads |
| --- | --- | --- | --- |
| Category home | Lists subcategories, latest items, search box | build-time JSON | 1 unit below the fold |
| Subcategory hub | Lists items, filters, tags | build-time JSON | 1 in-feed unit per 8 cards |
| Item page (article, guide, course card, exam) | One item | MDX or JSON | 1 after intro, 1 mid, 1 end |
| Tag page | Items with one tag | build-time index | 1 in-feed unit |
| Search page | Client search over a prebuilt index | static JSON index | none |
| Link directory | Curated outbound links | JSON link list | 1 unit at end |
| Interactive page (quiz, timer, flashcards) | Runs in the browser | local storage, optional sync | none inside controls; 1 unit outside the tool area |
| About pages | Trust and policy | static | none |

Ad rules for all page types:

- AdSense only, auto ads off, manual units only.
- No ad inside or next to buttons, inputs or quiz answers. Ads must not look like controls.
- At most 3 units on a long article, 1 on a short page.
- No ads on pages that reproduce NCERT or ePathshala content. The ePathshala license bars commercial use and ads with its e-content `[VERIFIED in website-categories-free-ad-research.md]`. Our policy: link to NCERT, never copy it.
- Affiliate links carry a visible "affiliate" label and `rel="sponsored nofollow"`.

Shared SEO rules:

- One `<title>` and meta description per page, from frontmatter.
- Canonical URL with a trailing slash on every page.
- JSON-LD by type: `Article` / `BlogPosting`, `HowTo` only when steps are real, `FAQPage` only for visible FAQs, `Course` for course cards, `BreadcrumbList` everywhere, `JobPosting` never (we do not host jobs).
- `sitemap.xml` per site, linked from the root sitemap index on `oriz.in`.
- RSS or Atom feed per hub.
- Open Graph image made at build time.
- "Last reviewed" date shown on guides, exams and money or career pages.
- Internal links: each item links to 3 related items and to its topic category (plan.md topic links).

## 3. read

### 3.1 Purpose

`/read/` publishes original text: blog posts, how-to guides, a reference glossary, reviews and a newsletter. Level 1 repo `oriz-read`, Worker `oriz-read`. Status: build.

### 3.2 Subcategories

| Sub | What it holds | Path | Repo | Status | Data and license |
| --- | --- | --- | --- | --- | --- |
| blog | The 16 current hubs and shared blog code | `/read/blog/<hub>/<post>/` | `oriz-read-blog` (was `oriz-guides`); level 3 `oriz-read-blog-<hub>` | exists | own MDX, own license |
| guides | How-to, checklists, explainers, glossary, FAQ | `/read/guides/<slug>/`, `/read/guides/glossary/<term>/` | `oriz-read-guides` | later | own text; any Wikipedia quote is CC BY-SA and needs attribution and share-alike `[VERIFIED]` |
| reviews | Original software and book reviews | `/read/reviews/<slug>/` | `oriz-read-reviews` | later | own text; affiliate links labeled |
| newsletter | Sign-up and archive of past issues | `/read/newsletter/`, `/read/newsletter/<issue>/` | `oriz-read-newsletter` | link-out guide | beehiiv free tier, 2,500 subscribers `[VERIFIED in plan.md]`; archive copied as own MDX |

Columns other than Sub repeat detail only; the list itself is owned by `00-overview.md` section 10.

### 3.3 Page types and URLs

| Page | URL |
| --- | --- |
| read home | `/read/` |
| blog index (all hubs) | `/read/blog/` |
| hub home | `/read/blog/<hub>/` |
| post | `/read/blog/<hub>/<post>/` |
| hub tag | `/read/blog/<hub>/tag/<tag>/` |
| hub feed | `/read/blog/<hub>/feed.xml` |
| guides index | `/read/guides/` |
| guide | `/read/guides/<slug>/` |
| glossary index and term | `/read/guides/glossary/`, `/read/guides/glossary/<term>/` |
| review | `/read/reviews/<slug>/` |
| newsletter | `/read/newsletter/`, `/read/newsletter/<issue>/` |
| search | `/read/search/` |

### 3.4 Features

- MDX posts with frontmatter: title, description, date, updated, hub, tags, author, reviewed.
- Reading time, table of contents, related posts, previous and next.
- Giscus comments (from `oriz-community-comments`), loaded on click to save data.
- Client search: a build-time JSON index per hub, merged index on `/read/search/`.
- Bookmarks and reading history: local first, synced through `oriz-api` when signed in.
- Offline: Serwist caches the last 20 posts read.
- Share button (Web Share API), print stylesheet.
- Topic cross-links to money, health, travel, civic, work and learn.

### 3.5 The 16 blog hubs

File counts today `[VERIFIED in plan.md, git ls-files]`.

| Hub | Files | Old path | New path | Topic link |
| --- | --- | --- | --- | --- |
| ai | 43 | `/blog/ai/` | `/read/blog/ai/` | tools |
| banking | 34 | `/blog/banking/` | `/read/blog/banking/` | money |
| business | 31 | `/blog/business/` | `/read/blog/business/` | work |
| careers | 45 | `/blog/careers/` | `/read/blog/careers/` | work |
| family | 55 | `/blog/family/` | `/read/blog/family/` | none |
| food | 59 | `/blog/food/` | `/read/blog/food/` | health |
| gov | 37 | `/blog/gov/` | `/read/blog/gov/` | civic |
| health | 61 | `/blog/health/` | `/read/blog/health/` | health |
| home | 65 | `/blog/home/` | `/read/blog/home/` | none |
| invest | 92 | `/blog/invest/` | `/read/blog/invest/` | money |
| learn | 38 | `/blog/learn/` | `/read/blog/learn/` | learn |
| leisure | 58 | `/blog/leisure/` | `/read/blog/leisure/` | play |
| style | 56 | `/blog/style/` | `/read/blog/style/` | shop |
| tax | 38 | `/blog/tax/` | `/read/blog/tax/` | money |
| tech | 69 | `/blog/tech/` | `/read/blog/tech/` | tools |
| travel | 62 | `/blog/travel/` | `/read/blog/travel/` | travel |

Reuse plan:

- Keep each hub repo and its Worker. Rename repo to `oriz-read-blog-<hub>`.
- Change the hub `basePath` and `assets.base_path` from `/blog/<hub>` to `/read/blog/<hub>`.
- Shared layout, MDX components and SEO helpers stay in `oriz-read-blog` and are consumed by the hubs.
- Topic links are cross-links only. No post moves out of read.
- Hubs keep their own Worker so no Worker passes 20,000 files `[VERIFIED limit]`. Split a hub if it passes 15,000 files.

### 3.6 Redirects

| From | To | Code |
| --- | --- | --- |
| `/blog/*` | `/read/blog/:splat` | 301 |
| `/blog/` | `/read/blog/` | 301 |
| `/blog/<hub>/feed.xml` | `/read/blog/<hub>/feed.xml` | 301 |
| `/guides/*` (old umbrella name, if any link exists) | `/read/guides/:splat` | 301 `[GUESS: check logs]` |

Redirects live in Cloudflare Bulk Redirects (PRD 05 section 16.1, PRD 06 section 7), and in Netlify `_redirects` for the backup. The root Worker stays static-only with no script, so it holds no redirect rules. Old URLs in sitemaps are replaced in the same release.

Hub content check: the `family` and `home` hubs are topic names. Their posts must hold no personal or family details of the owner.

### 3.7 Acceptance criteria (read)

1. All 16 hubs build and serve under `/read/blog/<hub>/`.
2. A link check over every old `/blog/` URL returns 301 to the right new URL, then 200. Zero 404s.
3. Each hub has a valid sitemap and feed. Google Rich Results test passes on 3 sample posts per hub.
4. Lighthouse mobile: performance 90+, accessibility 95+, SEO 100 on a sample post.
5. No ad unit sits within 150 px of a button or form control.
6. Search finds a post by title words on `/read/search/`.
7. Bookmarks work signed out (local) and sync after sign-in.
8. Works offline for posts already read.
9. Newsletter: the sign-up form posts to beehiiv only after a visible consent line, and a test address receives the welcome mail.
10. Reviews: every affiliate link shows a visible "affiliate" label and `rel="sponsored nofollow"`; the label lint fails the build otherwise.
11. Private-data grep (the same deny list as `oriz-me`, PRD 04 section 7.2) passes over all 16 hub content folders.

## 4. learn

### 4.1 Purpose

`/learn/` offers structured study help: course links, exam prep, practice and study tools. Level 1 repo `oriz-learn` (from today's `oriz-learning`), Worker `oriz-learn`. Status: exists.

### 4.2 Subcategories

| Sub | What it holds | Path | Repo | Status | Data and license |
| --- | --- | --- | --- | --- | --- |
| courses | Directory of free courses (SWAYAM, NPTEL, others) and Indian-language learning links | `/learn/courses/<subject>/` | `oriz-learn-courses` | link-out guide | own JSON link list; directory UI may reuse `9d8dev/directory` (MIT) `[LIKELY]` |
| exams | Original prep: syllabus checklists, dates, strategy | `/learn/exams/<exam>/` | `oriz-learn-exams` | build | own text; dates link to the official notice |
| practice | Quizzes, mock tests, flashcards | `/learn/practice/<set>/` | `oriz-learn-practice` | exists (in `oriz-learning`) | own question JSON; flashcard code may reuse `megafarad/barabara` (MIT) `[VERIFIED in plan.md]` |
| study | Timers, grade tools, NCERT companion, AI tutor | `/learn/study/<tool>/` | `oriz-learn-study` | exists (in `oriz-learning`) | own code; NCERT only as links, never copied |

### 4.3 Page types and URLs

| Page | URL |
| --- | --- |
| learn home | `/learn/` |
| courses index, subject list | `/learn/courses/`, `/learn/courses/<subject>/` |
| exams index, exam page | `/learn/exams/`, `/learn/exams/<exam>/` |
| exam syllabus checklist | `/learn/exams/<exam>/syllabus/` |
| practice index, set, result | `/learn/practice/`, `/learn/practice/<set>/` (result shown in page, not a new URL) |
| study tool | `/learn/study/<tool>/` (for example `timer`, `grades`, `ncert`, `tutor`); language links at `/learn/courses/languages/` |
| search | `/learn/search/` |

### 4.4 Features

- Quiz engine: question JSON (id, text, options, answer, explanation, tags), timer, score, review of wrong answers.
- Flashcards with spaced repetition. Progress stored locally, synced through `oriz-api` when signed in.
- Syllabus checklist with tick boxes, saved locally and synced.
- Pomodoro timer and grade or percentage tools run fully in the browser.
- AI tutor uses the shared AI widget from the kit. Must show a "may be wrong" note `[LIKELY: needs a free model path, see plan.md]`.
- Exam pages show "last reviewed" and a link to the official site for every date.
- Offline: practice sets and tools work offline after first load.

### 4.5 SEO and ads

- JSON-LD: `Course` on course cards (provider = the real provider), `Quiz` not used `[GUESS: low rich-result value]`, `FAQPage` only for visible FAQs.
- Exam pages target "<exam> syllabus checklist" style queries with original text.
- Ads: none inside a running quiz or timer. One unit on the result area below the score, one on exam and course pages at the end.
- No ads on any page that shows NCERT content. We only link to it.

### 4.6 Redirects

| From | To | Code |
| --- | --- | --- |
| `/learning/*` | `/learn/:splat` | 301 |
| `/blog/learn/*` | `/read/blog/learn/:splat` (covered by `/blog/*`) | 301 |

### 4.7 Acceptance criteria (learn)

1. All current `oriz-learning` pages serve under `/learn/`; every old `/learning/` URL returns 301 then 200.
2. A practice set runs, scores and shows explanations with no network after first load.
3. Flashcard and checklist progress survives reload and syncs after sign-in.
4. Each exam page has an official source link and a "last reviewed" date.
5. A scan finds no NCERT text copied into the repo.
6. No ad unit renders inside a quiz or timer container.

## 5. work

### 5.1 Purpose

`/work/` helps with careers, job search and small business. It does not host job posts. Level 1 repo `oriz-work`, Worker `oriz-work`. Status: build.

### 5.2 Subcategories

| Sub | What it holds | Path | Repo | Status | Data and license |
| --- | --- | --- | --- | --- | --- |
| careers | Career path guides, interview prep, resume guides; resume builder linked from tools | `/work/careers/<slug>/` (builder stays at `/tools/documents/resume/`) | `oriz-work-careers` | build | own text; builder code in `oriz-documents` |
| jobs | Links to official job portals (central, state, public sector) | `/work/jobs/`, `/work/jobs/<group>/` | `oriz-work-jobs` | link-out guide | own JSON link list, official sites only |
| business | Small business and freelance basics: registration, invoices, GST basics | `/work/business/<slug>/` | `oriz-work-business` | later | own text; links to official portals; invoice tool at `/tools/documents/invoice/` |

### 5.3 Page types and URLs

| Page | URL |
| --- | --- |
| work home | `/work/` |
| careers index, guide | `/work/careers/`, `/work/careers/<slug>/` |
| jobs directory, group | `/work/jobs/`, `/work/jobs/<group>/` |
| business index, guide | `/work/business/`, `/work/business/<slug>/` |
| search | `/work/search/` |

### 5.4 Features

- Guides in MDX with "last reviewed" dates and official source links.
- Job portal directory: JSON with name, URL, owner body, region, last checked. A weekly GitHub Action checks each link and opens an issue on failure.
- Cross-links to the resume builder and invoice tool in `/tools/documents/`, and to `careers` and `business` blog hubs.
- No user accounts needed. Saved guides use the shared bookmark feature.

### 5.5 SEO and ads

- JSON-LD: `Article`, `BreadcrumbList`. Never `JobPosting`, because we do not host jobs.
- Ads: one after intro and one at end of guides; one at end of the jobs directory. No ads between link rows, so ads are not mistaken for portal links.
- Business and tax pages carry a "general information, not advice" note.

### 5.6 Redirects

| From | To | Code |
| --- | --- | --- |
| `/resume/*` | `/tools/documents/resume/:splat` | 301 |
| `/invoice/*` | `/tools/documents/invoice/:splat` | 301 |
| `/blog/careers/*`, `/blog/business/*` | `/read/blog/...` (covered by `/blog/*`) | 301 |

### 5.7 Acceptance criteria (work)

1. `/work/` and all three subcategories build and deploy to Worker `oriz-work`.
2. The link checker passes on every job portal entry, and fails loudly on a broken one.
3. Old `/resume/` and `/invoice/` URLs return 301 then 200.
4. No page uses `JobPosting` markup.
5. Every business guide has a source link and a "last reviewed" date.

## 6. Open questions

1. Merge `reference` into `guides` (recommended) or keep it separate?
2. Keep resume guides inside `careers` with the builder as a tools cross-link (recommended), or give resumes its own sub?
