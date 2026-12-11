# 02. Build strategy and workflow plan

Status: draft for owner approval. Date: 2026-12-12.
Scope: how the ORIZ repo tree gets built by agents, in what order, with what gates.
Sources: research notes `agent-orchestration.md`, `github-org.md`, `stack-minimal-code.md`, `ux-pwa.md` (2026-12-12, kept outside the repo), and PRD v2 in `../`.

## 1. Strategy decision

Options compared:

| Option | Pros | Cons |
| --- | --- | --- |
| Top-down only | Tree and names fixed early | Parents point at empty leaves; template bugs found late |
| Bottom-up only | Real code first | No shared contract; leaves drift apart |
| Hybrid (recommended) | Contract fixed first, real leaves prove it, parents are cheap at the end | Two passes over the tree |
| Backtracking search | Explores options | Wasteful at fleet scale; no gain for known shapes |

Recommendation: hybrid. [LIKELY]

1. Top-down skeleton. Fix the contract first: `taxonomy.yaml`, naming, templates, CI, license, README shape, `oriz.json` schema. Create umbrella repos as empty shells with an index page.
2. Bottom-up build. Build leaves in waves. Parents only bump submodule pointers and regenerate their index page.
3. Backtracking is per repo, never per tree. Use `git revert` on that repo. Never rewrite history. If many repos in a wave fail for the same reason, the template is wrong: stop the wave, fix the template, run `copier update` on the affected repos, and re-run only the failed leaves. A revert does not undo a deploy, so redeploy after the revert. [LIKELY]

## 2. Fixed rules for every phase

- Agents never invent repo structure. Copier generates it. Agents write only the tool code and content. [VERIFIED copier update: https://copier.readthedocs.io/en/latest/updating/]
- Agents never create repos. One throttled queue does it (section 6).
- Fork or wrap a library first. Own code is the last option.
- Anything that needs a server becomes a guide page with links. No server code.
- Deleting a repo is irreversible. It always needs the owner.
- One JSON manifest (`oriz-root/manifest.json`) holds each planned repo and its status: `planned`, `created`, `built`, `green`, `failed`, `guide`. The pipeline reads it on start, so it can resume after any crash.

## 3. Phases

### Phase 0. Plan approval (owner gate A)

- Input: this PRD set.
- Work: none by agents beyond review fixes.
- Gate A: the owner approves the PRD, the taxonomy and this workflow plan.

### Phase 1. Contract and skeleton (top-down)

Work:

- Create the org (name to check, see `github-org.md`) and the `.github` repo with profile README, community files and reusable CI workflows. [VERIFIED for inherited defaults]
- Write `taxonomy.yaml`: every category, subcategory and sub-subcategory, and for each leaf a type: `tool`, `site`, `pwa`, `extension`, `userscript`, `cli`, `package`, `dataset` or `guide`.
- Write 3 Copier templates in the `oriz-dev-kit` repo: `leaf` (Astro + shadcn/ui island), `guide` (Starlight links page), `umbrella` (submodules + index page).
- Write the `oriz.json` schema and the leaf CI: install, lint, build, unit test, static-export check, Playwright smoke test, axe check.

Agents: 1 workflow, about 20 to 40 agents (one per template file group, one per taxonomy top category, one skeptic per output). [GUESS]
Done check: each template generates a repo that passes its own CI from a clean clone.

### Phase 2. Pilot (owner gate B: previews)

Work: build 3 to 5 typical leaves from the templates:

1. A calculator: `oriz-tools-calculators-finance` (own small code, shadcn form).
2. A fork wrap: `oriz-tools-text` (Omni-Tools, MIT).
3. A heavy WASM tool: `oriz-tools-media-image` (Squoosh, Apache-2.0).
4. A guide: `oriz-read-guides` (Starlight, "best tools" links).
5. One odd case: a userscript or extension for one pilot tool (optional).

Agents: 1 workflow, about 15 to 25 agents (builder, skeptic, fixer per leaf). [GUESS]
Done check: each pilot is deployed to a free GitHub Pages preview URL, passes CI, works offline where it claims to, and passes axe.
Gate B: the owner opens each preview and approves the look and the template. Fixes go into the templates, not into single repos.

### Phase 3. Umbrella shells

Work: the queue creates umbrella repos from the `umbrella` template, top level first, then nested levels. Only umbrellas with a child in the current tier (W1, W2, W3 in `00-org-prd.md`) are created; the rest stay in `taxonomy.yaml` until their tier starts. Each gets an index page from `taxonomy.yaml`.
Agents: none for creation (script). 1 small workflow to check index pages, one agent per top category. [GUESS]
Done check: every umbrella in `taxonomy.yaml` exists, has topics, and its index page builds.

### Phase 4. Leaf waves (bottom-up)

Work, per wave:

1. Queue creates the wave's repos from the right template.
2. One builder agent per leaf writes the tool or guide.
3. One skeptic agent per leaf checks the result against the leaf brief.
4. At most one fix round per leaf.
5. CI must be green. Status goes to `green` or `failed` in the manifest.
6. Parent umbrellas bump submodule pointers.

Wave size: 20 to 50 leaves. [LIKELY] W1, W2, W3 are priority tiers; each tier runs as several waves.
Order: Tools first (highest value, most reuse of forks), then guide pages, then other categories.
Wave gate: 90 percent or more green to start the next wave. Below that, stop and treat it as a template bug (section 1, point 3). [GUESS on the threshold]
Owner gate C: the owner sees a short report after waves 1 and 2, then every 5 waves. The owner can stop at any gate.

### Phase 5. Aggregate

Work: `oriz-root` bumps all umbrella pointers, builds `catalog.json` and the site map, and runs the full Pagefind index.
Done check: catalog count equals the leaf count in `taxonomy.yaml` minus `planned` rows. No leaf imports a parent path.

### Phase 6. Upkeep

- Template fixes reach all repos with `copier update`, in batches through the same queue.
- A weekly job re-runs CI on all leaves and opens an issue on any failure.
- Dead link check on guide pages, weekly.

## 4. Counts

The final counts come from `taxonomy.yaml` in Phase 1. Planning numbers: [GUESS]

| Item | Planning count |
| --- | --- |
| Top-level umbrellas | 15 to 25 |
| Nested umbrellas (level 2 and 3) | 150 to 300 |
| Leaf repos (tools, sites, guides) | 800 to 1,500 |
| Waves at 40 leaves | 20 to 40 |
| Agents per wave (builder + skeptic + fixer) | about 100 to 130 |
| Agents in total, all phases | about 2,500 to 5,000 |

"Thousands of agents" means many sequential workflows, not thousands at once.

## 5. Agent and proxy limits

Workspace limits (from `C:/ws/AGENTS.md`):

- 256 subagents and 256 workflow agents at once.
- About 900 agents per workflow. Nesting depth 5. One `workflow()` level.
- Results are deduped in code, then tree-merged in batches of at most 60,000 characters (later levels 15,000), at most 4 levels.
- An agent idle 15 minutes or more is stuck: stop it, fix the input, resume.
- A `null` result after an API error: retry up to 2 more times, then log it.
- All agents ask the proxy for the `default` alias. Never a raw model ID.

Plan: one workflow per wave (about 100 to 130 agents at 40 leaves). Run at most 1 wave at a time by default. Two waves may overlap only if their combined live agents stay under 256, for example 2 waves of 30 leaves (about 100 agents each). [GUESS]

## 6. GitHub throughput

Limits: about 80 content-creating requests per minute, 500 per hour, 100 concurrent requests, 5,000 REST requests per hour per user. [VERIFIED https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api]

Queue rules:

- One process creates repos, sets topics and pushes the first commit. Agents only push to repos that already exist.
- At most 1 repo every 15 seconds (240 per hour), under the 500 per hour limit. [LIKELY]
- Honor `Retry-After` and back off on secondary limit errors.
- Skip repos that already exist, so re-runs are safe.
- At about 50 repos per hour with pushes included, 1,500 leaves take about 30 hours of queue time, spread across waves. [GUESS]

Hosting limits: GitHub Pages 1 GB per site, soft 100 GB per month bandwidth, 10 builds per hour; deploy with an Actions workflow. [LIKELY] Leaves use GitHub Pages only. `oriz.in` stays on the existing `oriz-in` assets-only Worker; no new Worker, route or cron (PRD v2 `../05-roadmap.md`).

## 7. Gates per leaf (required checks on `main`)

1. Install with a lockfile.
2. Lint.
3. Build to static output. No server routes.
4. Unit tests.
5. Playwright smoke test of the main action.
6. axe accessibility check.
7. License check: the fork's license is kept; copyleft forks stay under the same license.
8. Secret scan (`betterleaks`) and work-name scan before the first public push.

## 8. Owner approval points

| Gate | When | Owner sees |
| --- | --- | --- |
| A | Before any repo exists | This PRD set and `taxonomy.yaml` draft |
| B | After the pilot | 3 to 5 preview URLs |
| C | After waves 1 and 2, then every 5 waves | Green rate, failures, sample URLs |
| Any delete | Any time | The repo name and reason |

## 9. Done checks for the whole program

- Every row in the manifest is `green` or `guide`, or has an open issue.
- Every leaf builds from a clean clone of itself only.
- `oriz-root` catalog count matches the manifest.
- All repos are public, MIT or the inherited fork license, with no secrets and no work names.
- The org profile README shows the full taxonomy map and 6 pinned repos.

## 10. Open items

- Org name availability. [GUESS]
- Final taxonomy counts. [GUESS]
- Wave green threshold of 90 percent. [GUESS]
- Pagefind Hindi stemming and vite-plugin-pwa with Astro static output, still unchecked (`ux-pwa.md`).
