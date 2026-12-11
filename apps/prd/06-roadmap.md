# 06. Roadmap and delivery

Draft for owner review. Written 2026-12-11. Source plan: `../plan.md`.
This file is in a public repo. It holds no private data and no secrets.

Tags: `[VERIFIED]` checked on an official page or in repo files. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

## 1. Delivery rules

- Phases run in owner order: 1 sign-in, 2 the 111-answer build, 3 category restructure, 4 later work.
- A phase starts only when the one before it passes its done check.
- Money: ₹0 only. Near any free limit, stop and tell the owner.
- Every task ends with build, test and lint output pasted in its report.
- UI tasks are checked in a browser at phone width (360 px) and desktop width.
- Agents commit only their own paths. No force-push, no history rewrite.

## 2. Agent roles

| Role | Does | Owns |
| --- | --- | --- |
| planner | Splits a phase into tasks, writes briefs | task list |
| implementer | One task, one repo or file set | its listed paths |
| reviewer | Reads the diff, checks rules | review notes |
| verifier | Runs the done check for big or risky tasks | evidence list |
| redirect agent | Builds and tests redirect rows | redirect list |
| data agent | JSON data, GitHub Actions refresh | `data/` folders |
| release agent | Deploys to Cloudflare and weekly Netlify | deploy jobs |
| monitor agent | Daily checks in section 10 | check log |

One implementer per repo at a time. Shared kit (`oriz-kit`) changes go first and alone.

## 3. Phase 1: sign-in

Goal: Google sign-in and sync on one live site and on `/me/account/`.

| # | Task | Owner | Done check |
| --- | --- | --- | --- |
| 1.1 | Auth port in the kit (`auth` adapter, Firebase Auth behind it) | implementer | Apps import the port, not the SDK; unit tests pass |
| 1.2 | `SyncPort` for settings sync (Turso through `oriz-api`, PRD 05 sections 5 and 9) | implementer | Port has a fake adapter for tests |
| 1.3 | `oriz-api` Hono Worker: `/v1/me`, `/v1/sync` routes (spec: PRD 05 section 10) | implementer | Local `wrangler dev` passes route tests |
| 1.4 | Turso database and schema migration | implementer | Migration runs forward on a fresh database |
| 1.5 | Sign-in button and `/me/account/` page | implementer | Browser check: sign in, sign out, delete account |
| 1.6 | Wire sync into one live site (pilot: `oriz-text`) | implementer | A setting saved on phone shows on desktop |
| 1.7 | Privacy page update for sign-in data | implementer | `/about/privacy/` lists stored fields |
| 1.8 | Review and verify | reviewer, verifier | Evidence list complete |

Test plan:

- Unit: auth port, sync port, fake adapters.
- API: route tests for signed-out (401), signed-in (200), bad token (401), deleted user (404).
- Browser: Edge at 360 px and 1280 px; sign-in popup, redirect flow, offline PWA still loads.
- Security: no tokens in logs; CORS allows only `oriz.in` origins; secrets only in Worker secrets.

## 4. Phase 2: the 111-answer build

Goal: every grill answer is marked done with evidence.

| # | Task | Owner | Done check |
| --- | --- | --- | --- |
| 2.1 | Load the 111 answers into a tracker (`features.json`) | planner | 111 rows, each with status `todo` |
| 2.2 | Group answers by repo, one batch per repo | planner | No answer in two batches |
| 2.3 | Build each batch | implementer per repo | Batch tests pass, build passes |
| 2.4 | Review each batch | reviewer | No open blocking notes |
| 2.5 | Mark rows done with evidence (commit, test output, screenshot) | verifier | Each `done` row has evidence |
| 2.6 | Deploy changed sites | release agent | Live URL returns 200 |

Test plan:

- Each answer has its own check: a test, a screenshot or a live URL.
- Full build of every changed site. Link check on each built `out/` folder.
- Lighthouse on one page per changed site: performance 90 or more on mobile `[GUESS target]`.

## 5. Phase 3: category restructure

Goal: 16 level 1 repos, the merged level 2 repos, redirects pass a link check, Worker count under 50.

### 5.1 Merged subcategories

The list is `00-overview.md` section 10 (the only master table): 16 categories, 54 level 2 subs, 3 or 4 per category. It replaces the 84 level 2 repos in `plan.md` once approved `[GUESS, draft]`.

### 5.2 Tasks

| # | Task | Owner | Done check |
| --- | --- | --- | --- |
| 3.1 | Owner approves categories and merged subs (form, section 9) | planner | Answers saved |
| 3.2 | Create 16 level 1 umbrella repos `oriz-<cat>` | implementer | 16 public repos, each with license and README |
| 3.3 | Create level 2 repos `oriz-<cat>-<sub>`, add as submodules | implementer | Each umbrella `git submodule status` is clean |
| 3.4 | Move existing apps into new slots (`plan.md` section 4 table; new paths in section 7 below) | implementer per app | Old and new builds both pass before cut-over |
| 3.5 | Move 16 blog hubs to `/read/blog/<hub>/` | implementer | All posts build at new paths |
| 3.6 | Category home pages for each `/<cat>/` | implementer | 16 pages live, each links to its subs |
| 3.7 | Site pages on every site (`00-overview.md` section 7.1) | implementer | All 8 pages reachable from every footer |
| 3.8 | Redirect list and Bulk Redirects | redirect agent | Section 7 checks pass |
| 3.9 | Sitemaps, Search Console, Bing, IndexNow | release agent | New sitemap accepted; old URLs show redirect |
| 3.10 | Worker count audit | verifier | Under 50 Workers, under 100,000 requests a day |
| 3.11 | Netlify weekly backup job for each static site | release agent | One weekly run succeeds, credits under 300 |

Test plan:

- Build every site from a clean clone with submodules.
- Link check on every `out/` folder: no internal 404, every internal link ends with `/`.
- Redirect test script: every old URL returns 301 to its final URL in one hop.
- PWA check: one install test per new site (Serwist).
- Ads check: no ad next to buttons; slot height reserved (CLS under 0.1 `[GUESS target]`).

## 6. Phase 4: later

| # | Task | Owner | Start when |
| --- | --- | --- | --- |
| 4.1 | Level 3 repos | implementer | A level 3 item gets its first page |
| 4.2 | Members-only articles with a Worker check | implementer | Owner picks `plan.md` question 8 option A and a ₹0 per-sale fee option exists |
| 4.3 | Split a hub into two Workers | implementer | A hub passes 15,000 files |
| 4.4 | Astro for read hubs (review only) | planner | Only after 4.3 happens |
| 4.5 | VPS move plan | planner | Only if a free limit is reached |

## 7. Redirect migration plan

Rules: 301, one hop, straight to the final URL, no chains `[VERIFIED rule in plan.md]`.
Budget: Cloudflare Bulk Redirects Free, 15 rules, 5 lists, 10,000 URLs `[LIKELY]`; verify on the official limits page before phase 3.
URL scheme: `00-overview.md` section 7.2. Tool groups keep their short names, so each old path moves once.

| Old path | New path | Kind |
| --- | --- | --- |
| `/text/*` | `/tools/text/*` | subpath |
| `/dev-tools/*` | `/tools/dev-tools/*` | subpath |
| `/design/*` | `/tools/design/*` | subpath |
| `/images/*` | `/tools/images/*` | subpath |
| `/pdf/*`, `/invoice/*`, `/resume/*` | `/tools/documents/<x>/*` | 3 subpath items |
| `/money/<calculator>/` | `/tools/money/<calculator>/` | URL rows (`/money/` becomes the category home) |
| `/markets/*` | `/tools/markets/*` | subpath |
| `/markets/nifty-signal/` | `/tools/markets/` | URL row (tool dropped) |
| `/cards/*` | `/money/cards/*` | subpath |
| `/learning/*` | `/learn/*` | subpath |
| `/blog/*` | `/read/blog/*` | subpath |
| `/play/puzzles/*` | `/play/games/*` | subpath (only if the path is live) |
| `/privacy/`, `/terms/`, `/contact/` | `/about/<x>/` | 3 URL rows |
| 104 old tool rows (PRD 02 section 2.2) | final tool URLs | URL rows, only where a subpath rule does not cover them |

Budget check: about 14 subpath rows plus at most 104 + 8 URL rows is under 130 of 10,000. The blog has about 940 files over 16 hubs, but one `/blog/*` subpath row covers every post, so posts use no URL rows `[GUESS until counted in CI]`.

New paths above follow `00-overview.md` section 7.2 and change only if the owner changes it `[GUESS]`.

Steps:

1. Export every live URL from current sitemaps into `redirects.csv` (old, new).
2. Script checks: no new path is also an old path (no chains), no duplicates, every new path builds.
3. Deploy new sites first. Old paths keep working.
4. Turn on Bulk Redirects list. Run the redirect test: each old URL returns 301 and one hop to a 200.
5. Submit new sitemaps. Keep old sitemaps for 30 days so crawlers see the 301s `[GUESS]`.
6. Watch Search Console coverage for 4 weeks. Fix any 404 the same day.

Rollback: turn off the redirect list; the old sites stay deployed until 4 clean weeks pass.

## 8. Risks register

| # | Risk | Chance | Impact | Guard |
| --- | --- | --- | --- | --- |
| R1 | A free limit is hit (Worker requests, Turso, Netlify credits) | Medium | Site down or billed | Daily usage check; stop at 70% (`00-overview.md` section 6); no card on file |
| R2 | Netlify credits run out (15 per deploy, 300 a month `[LIKELY]`) | Medium | Backup stale | Weekly deploy only |
| R3 | Worker passes 20,000 files `[VERIFIED limit]` | Low now | Deploy fails | File count in CI; split at 15,000 |
| R4 | SEO drop after URL moves | High | Less traffic and ads | One-hop 301s, sitemaps, 4-week watch |
| R5 | Redirect budget too small | Low | Missed redirects | Subpath rules first; count rows in CI |
| R6 | Fork license blocks commercial use | Medium | Must replace code | Read `LICENSE` before forking |
| R7 | AdSense policy issue (ads near buttons, thin pages) | Medium | Account warning | Ads check in tests; no ads on empty link-out pages |
| R8 | Legal: money, health or civic content misread as advice or official | Medium | Complaint | Disclaimers, grievance page, no emblems |
| R9 | Auth provider change or outage | Low | Sign-in breaks | Auth behind a kit port; static pages still work |
| R10 | Too many repos to maintain (16 + 54) | High | Slow updates | Merged subs; link-out repos hold only JSON |
| R11 | Secret or private data in a public repo | Low | Leak | betterleaks and string scan before every push |
| R12 | Agents edit the same repo at once | Medium | Lost work | One implementer per repo; `git commit --only` |

## 9. Open questions (form-ready)

Recommended option first in each.

1. Merged subcategories in 5.1? A. Approve as drafted (recommended). B. Change some. C. Keep the 84.
2. Tools subs? A. calculators, files, text-dev, generators-seo with design in generators-seo (recommended). B. Keep design separate.
3. Pilot site for sync? A. `oriz-text` (recommended). B. `oriz-money`. C. Home site.
4. Create repos for `later` subs now? A. Only `build` and `exists` subs; a `later` repo is made when it gets its first page, as in `00-overview.md` section 9 (recommended, lowers R10). B. Yes, empty.
5. Netlify backup? A. Weekly (recommended). B. Every push. C. Manual.
6. Keep old sitemaps after the move? A. 30 days (recommended). B. Remove at once.
7. Keep old sites deployed after redirects? A. 4 weeks (recommended). B. Remove at once.
8. Limit stop point? A. 70% of any free limit, as in `00-overview.md` section 6 (recommended). B. 80%.
9. Daily check report? A. GitHub issue per failure (recommended). B. One daily summary issue. C. Email.
10. Phase 2 start? A. After phase 1 done check (recommended). B. In parallel.
11. Restructure cut-over? A. One category at a time (recommended). B. All at once.
12. Lighthouse target? A. 90 mobile performance (recommended). B. 80.
13. Members-only articles? A. Phase 4 with Worker check, as in `plan.md` question 8 option A (recommended). B. Never.
14. Money calculators URL? A. `/tools/money/`, as in `00-overview.md` section 7.2 (recommended). B. `/money/calculators/`.
15. Framework? A. Next.js everywhere, split at 15,000 files (recommended). B. Astro for hubs.

## 10. Monitoring and daily checks

Run by a scheduled GitHub Actions job (free for public repos `[LIKELY]`). Owner: monitor agent.

| Check | How | Fail when | Action |
| --- | --- | --- | --- |
| Uptime | Fetch home and each category home | Not 200 | Open issue |
| Redirects | Sample 50 old URLs | Not one 301 hop to 200 | Open issue |
| Broken links | Link check on latest build | Any internal 404 | Open issue |
| Worker requests | Cloudflare usage | Over 70,000 a day (70%) | Tell owner |
| Turso usage | Turso dashboard or API | Over 70% of rows read or written | Tell owner |
| Netlify credits | Netlify usage | Over 210 a month (70%) | Skip next deploy, tell owner |
| File count | Count files in each `out/` | Over 15,000 | Plan split |
| API health | `oriz-api` `/v1/health` | Not 200 | Open issue |
| Data refresh | Last daily data job | Failed or older than 2 days | Open issue |
| Search Console | Weekly coverage review | New 404 or drop | Fix same day |
| Secrets | betterleaks on push | Any hit | Block push |

Weekly: Netlify backup deploy, Lighthouse on 5 pages, review open issues.
