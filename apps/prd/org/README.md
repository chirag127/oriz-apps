# ORIZ org PRD set

Status: draft for owner approval. Date: 2026-12-12.
Builds on PRD v2 in `../`. This set covers the GitHub org, the repo tree, the stack and the build plan.

## Files

| File | What it covers |
| --- | --- |
| `00-org-prd.md` | Goals, hard rules R1 to R12, GitHub org, repo levels, full repo tree with tiers, template contract, profile repo |
| `01-stack.md` | Chosen tool per job, the `oriz-dev-kit` template, forks and libraries per Tools subcategory, guide-only jobs |
| `02-strategy-and-workflows.md` | Hybrid build strategy, phases 0 to 6, counts, agent and GitHub limits, per-leaf gates, approval gates |

## Terms used in all files

- Tier: `W1` (contract and pilot), `W2`, `W3`. A tier runs as several waves.
- Wave: 20 to 50 leaves built by one workflow.
- Template: Copier templates `leaf`, `guide`, `umbrella` in `oriz-dev-kit`. Not the same as the npm repo `oriz-kit`.
- Hosting: leaves on GitHub Pages; `oriz.in` on the existing `oriz-in` Worker. No new Worker.

## What the owner must approve (Gate A)

1. The hybrid strategy: top-down contract first, then bottom-up leaf waves, revert per repo.
2. The org name: `oriz` if free, else `oriz-in` (not checked yet).
3. The repo tree and tiers in `00-org-prd.md` section 6, as the `taxonomy.yaml` draft.
4. The rule that server-heavy jobs become guide pages with links, never builds.
5. The stack: Astro, shadcn/ui default look (Base UI), Starlight, Pagefind, `@vite-pwa/astro`, Copier.
6. The fork list and licenses, including copyleft forks (IT-Tools GPL-3.0, BentoPDF AGPL-3.0) staying copyleft.
7. Hosting: GitHub Pages per leaf, no new Cloudflare Worker, route or cron, ₹0 total.
8. The pilot set: finance calculators, text tools, image tools, guides, optional userscript.
9. Scale: 20 to 50 leaves per wave, 90 percent green to continue, one wave at a time by default.
10. Gates B (pilot previews) and C (report after waves 1 and 2, then every 5), and owner approval for any repo delete.
