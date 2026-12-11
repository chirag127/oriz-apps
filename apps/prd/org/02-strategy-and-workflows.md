# 02. Strategy and workflows

Status: draft for owner approval. Date: 2026-12-12. Matches Round 7 (org form d304b8e1).
Scope: how agents build the oriz-co repo tree, in what order, with which gates, and how fast.

## 1. Strategy

Options compared:

| Option | Pros | Cons |
| --- | --- | --- |
| Top-down only | Names and tree fixed early | Parents point at empty leaves. Template bugs show up late. |
| Bottom-up only | Real code first | No shared contract. Leaves drift apart. |
| Hybrid (recommended) | Contract first, previews prove it, parents are cheap at the end | Two passes over the tree |

Recommendation: hybrid. [LIKELY]

1. Top-down contract: `taxonomy.yaml`, names, templates, CI, license, README shape.
2. Previews: 5 real pages prove the templates. The owner approves them.
3. Bottom-up mass build: leaves first, then parents. Leaves are independent. Parents depend on children: they only add submodule pointers and an index page.
4. Backtracking is per repo, never per tree (section 9).

## 2. Fixed rules for every phase

- Minimum code. Use libraries and ready components first (shadcn/ui defaults, Starlight, Pagefind, vite-pwa). No custom styling or palettes.
- Stack: Astro, tools as React islands, shadcn/ui, Starlight for guides and docs, Pagefind search, vite-pwa.
- Build rule: a page is either static, or a small free-server build (Hono Worker plus Turso). Anything else becomes a long guide page: original text, comparisons, FAQ, affiliate links with disclosure, ad slots.
- Every tool lives only under `tools`, in one of 11 subcategories: calculators, converters, files, media, text, web-dev, design, ai, generators, productivity, security.
- Agents never invent repo structure. Copier templates generate it. Agents write only tool code and content. [VERIFIED copier update: https://copier.readthedocs.io/en/latest/updating/]
- Agents never create repos. One throttled queue does that (section 7).
- One manifest, `site/manifest.json`, holds every planned repo and its status: `planned`, `created`, `built`, `green`, `failed`, `guide`. Every run reads it first, so any run can resume after a crash.
- Money: no card ever. Only allowed fees: own domain renewals, Google Play $25 once, Chrome Web Store $5 once.
- Public repos hold no family data, no shop data, no personal data, no secrets and no work names.
- Deleting a repo is irreversible. It always needs the owner.

## 3. Worker count

Rule from Round 7: one Cloudflare Worker per category hub, per blog hub, and per tools subcategory. Free plan limit: 100 Workers per account. [VERIFIED https://developers.cloudflare.com/workers/platform/limits/]

| Group | Workers | Note |
| --- | --- | --- |
| Main site (`site`, oriz.in home and router) | 1 | Routes paths to the other Workers |
| Category hubs (read, watch, play, learn, tools, apps, find, shop, social, money, health, work, civic, causes, travel, home, tech, personal) | 18 | One each |
| Tools subcategories | 11 | One each |
| Blog hubs under `read-blog` | 16 | Current hubs; final number from `taxonomy.yaml` [LIKELY] |
| Total | 46 | Limit 100. Headroom 54. Server builds run inside their category Worker. |

Rules:

- The 11 software hubs (web, mobile, desktop, extensions, cli, packages, mcp, bots, games, datasets, system) are repos under `apps` (`apps-web` and so on) served by the `apps` Worker. They get no Worker of their own unless the owner says so.
- A new Worker needs a row in this table first. Hard stop at 90 Workers: above that, merge, and tell the owner.
- Each Worker stays under 20,000 static files per version. [VERIFIED same page] Static asset requests are free and unlimited. [VERIFIED https://developers.cloudflare.com/workers/platform/pricing/]

## 4. Phases and exact workflows

### Phase 0. Plan approval (owner gate A)

- Input: this PRD set and a draft `taxonomy.yaml`.
- Workflow: none. Only review fixes.
- Gate A: the owner approves the PRD, the taxonomy, the Worker table and this plan.

### Phase 1. Org, transfer and contract

Workflow W1 (about 30 to 40 agents, one per item plus one skeptic each):

1. Owner check: the `oriz-co` org exists and the owner is admin. [LIKELY done in Round 7]
2. Transfer plan (`00-org-prd.md` section 6): each `chirag127/oriz-*` repo moves to `oriz-co` and drops the `oriz-` prefix, for example `chirag127/oriz-root` becomes `oriz-co/site`. GitHub redirects old URLs after a transfer and after a rename. [LIKELY https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository]
   - Scan each repo before transfer: `betterleaks`, work names, family and shop data. Private repos (the shop app) do not move to the public tree.
   - Transfer one repo at a time through the queue. Then update submodule URLs in `site` and every umbrella.
   - Never reuse an old repo name on `chirag127`, or the redirect breaks. [LIKELY]
3. Create the `.github` repo: profile README, community files, reusable CI workflows.
4. Write `taxonomy.yaml`: 18 categories, their subcategories and sub-subcategories, the 11 tools subcategories, the 11 software hubs. Each leaf gets a type from rule R1: `build`, `server-build`, `guide` or `later`.
5. Write 4 Copier templates in the `kit` repo: `leaf` (Astro plus React island), `guide` (Starlight long guide), `blog` (Astro blog hub), `umbrella` (submodules plus index page).
6. Leaf CI: install, lint, build, unit test, Playwright smoke test, axe check, license check, secret scan.

Done check: each template makes a repo that passes its own CI from a clean clone.

### Phase 2. Previews (owner gate B)

Workflow W2 (about 15 to 25 agents: builder, skeptic, fixer per preview). Five previews:

1. Site home (`site`): category grid from `taxonomy.yaml`, search, install as PWA.
2. Tools hub with calculators (`tools`, `tools-calculators`).
3. One Astro blog hub (`read-blog-<hub>`).
4. One guide page: long guide with comparison table, FAQ, affiliate links with disclosure, ad slots.
5. PDF tools (`tools-files`), from a library, client side only.

Each preview deploys to a free workers.dev URL. Each passes CI, axe, and works offline where it claims to.
Gate B: the owner opens each URL and approves. Fixes go into the templates, not into single repos.

### Phase 3. Umbrella shells

- Script, not agents: the queue creates umbrella repos from the `umbrella` template. Levels 1 and 2 now; level 3 when it gets its first page.
- Workflow W3 (one agent per category, 18 agents, plus skeptics): check index pages and topics.
- Done check: every umbrella in `taxonomy.yaml` exists, has topics, and its index page builds.

### Phase 4. Mass build (fastest safe plan, section 6)

Per leaf, inside one wave workflow:

1. The queue has already created the repo from the right template.
2. One builder agent writes the tool or guide.
3. One skeptic agent checks it against the leaf brief.
4. At most one fix round.
5. CI must be green. The manifest gets `green` or `failed`.
6. A script bumps parent submodule pointers after the wave.

Order: tools subcategories first (highest value, most library reuse), then guide pages, then other categories, then software hubs.

### Phase 5. Aggregate

- `site` bumps all umbrella pointers, builds `catalog.json` and the sitemap, and runs the Pagefind index.
- Done check: catalog count equals the manifest leaf count minus `planned` rows. No leaf imports a parent path.

### Phase 6. Ad approval and earning

- Ad approval plan: apply to AdSense once the site has enough original guide pages, plus privacy, about, contact, disclosure and grievance pages. [LIKELY AdSense wants original content and clear navigation]
- While AdSense is pending or refused, use fallback ad networks that need no card. Affiliates: Cuelinks, EarnKaro, Amazon, software and hosting programs, broker referrals with disclosure, donations.
- Guide pages are written for approval: original text, no thin pages, no copied text.

### Phase 7. Upkeep

- Template fixes reach repos with `copier update`, in batches through the queue.
- Weekly CI re-run on all leaves. Any failure opens an issue.
- Weekly dead-link check on guide pages.

## 5. Gates

| Gate | When | Owner sees |
| --- | --- | --- |
| A, plan | Before any new repo | PRD set, `taxonomy.yaml`, Worker table |
| B, previews | After Phase 2 | 5 preview URLs |
| C, progress | After waves 1 and 2, then every 5 waves | Green rate, failures, sample URLs |
| Any delete | Any time | Repo name and reason |

Wave gate (automatic): 90 percent or more green to start the next wave. Below that, stop: treat it as a template bug. [GUESS on the threshold]

Per-leaf required checks on `main`: lockfile install, lint, static build (or Hono Worker build), unit tests, Playwright smoke test, axe, license check, `betterleaks` plus work-name scan before the first public push.

## 6. Fastest safe mass build

Real limits:

| Limit | Value | Source |
| --- | --- | --- |
| Agents at once | 256 | Workspace rule |
| Agents per workflow | 1,000 hard cap; plan for 900 | Workspace rule |
| Nesting | depth 5, one `workflow()` level | Workspace rule |
| GitHub content creation | about 80 per minute, 500 per hour, 100 concurrent | [VERIFIED https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api] |
| GitHub REST | 5,000 per hour per user | [VERIFIED same page] |
| Proxy | shared rate limit at `127.0.0.1:8787` | [GUESS] measure before wave 1 |

Plan:

1. Decouple repo creation from building. The queue creates repos ahead of the agents: 1 repo every 10 seconds (360 per hour), under 500 per hour. It honors `Retry-After` and skips repos that exist. [LIKELY]
2. Pre-create the next wave's repos while the current wave builds. Agents never wait on GitHub.
3. Wave size: about 80 leaves. Builder plus skeptic plus fix is about 2.5 agents per leaf, so about 200 live agents. That stays under 256 with room for retries. [GUESS]
4. One workflow holds up to 4 waves in sequence (about 800 agents), under the 900 cap. Then start a new workflow that resumes from the manifest.
5. Pushes: about 3 to 5 content requests per leaf. 80 leaves times 5 is 400 per wave. Spread over the wave, this stays under 500 per hour if a wave takes about 1 hour. If GitHub returns a secondary limit error, the queue slows down and agents wait. [GUESS]
6. Proxy: if many agents fail with rate errors, cut wave size in half for the next wave. Never restart the proxy.
7. Rough speed: about 80 leaves per hour at best. 1,000 leaves take about 12 to 15 hours of wall time. [GUESS]

This is safe because each leaf is independent, each status lives in the manifest, and a bad wave stops before the next one starts.

## 7. Counts (planning)

Final numbers come from `taxonomy.yaml`. [GUESS]

| Item | Planning count |
| --- | --- |
| Category umbrellas | 18 |
| Nested umbrellas (levels 2 and 3) | 150 to 300 |
| Leaf repos | 800 to 1,500 |
| Waves at 80 leaves | 10 to 19 |
| Workflows at 4 waves each | 3 to 5 |
| Workers | 46 (section 3) |

## 8. Agent rules

- Every agent asks the proxy for the `default` alias, never a raw model ID.
- Results are deduped in code, then tree-merged in batches of at most 60,000 characters (later 15,000), at most 4 levels.
- Idle 15 minutes or more means stuck: stop it, fix the input, resume.
- A `null` result after an API error: retry up to 2 more times, then log it.
- Each agent owns one repo. No two agents write the same repo.

## 9. Backtracking

- One repo per agent task. A bad repo is reverted alone with `git revert`. No history rewrites, no force-push.
- A revert does not undo a deploy or a published package. Redeploy after the revert.
- Many failures with one cause means the template is wrong: stop the wave, fix the template, run `copier update` on the affected repos, re-run only `failed` rows.
- A wrong taxonomy branch: mark its rows `planned` again and archive the repos. Delete only with owner approval.
- A failed transfer: the repo stays on `chirag127` and its old URL still works. Retry it alone.

## 10. Open items

- Exact blog hub count. [LIKELY 16]
- Wave green threshold of 90 percent. [GUESS]
- Proxy rate number for wave sizing. [GUESS until measured]
- Which fallback ad networks accept a new site with no card. [GUESS] Research before Phase 6.
- Pagefind Hindi stemming and vite-pwa with Astro static output. Not yet checked.
