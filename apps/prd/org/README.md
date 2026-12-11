# ORIZ org PRD set

Status: draft for owner approval. Date: 2026-12-12. Matches Round 7 (org form d304b8e1).
Builds on PRD v2 in `../`. This set covers the `oriz-co` GitHub org, the repo tree, the stack and the build plan.

## Files

| File | What it covers |
| --- | --- |
| `00-org-prd.md` | Goals, hard rules R1 to R12, stack summary, Worker count, full repo tree, transfer plan, org profile, earning, previews, fast build |
| `01-stack.md` | Chosen tool per job, Worker table, forks per tools subcategory, guide template, earning layout, ad approval checklist |
| `02-strategy-and-workflows.md` | Hybrid strategy, phases 0 to 7, gates, fastest safe mass build, counts, agent rules, backtracking |

## Terms used in all files

- Types: `build`, `server-build` (Hono Worker plus Turso), `guide`, `later` (rule R1).
- Wave: about 80 leaves built by one wave inside a workflow.
- Template: Copier templates `leaf`, `guide`, `blog`, `umbrella` in `oriz-co/kit`.
- Hosting: Cloudflare Workers static assets, free. 46 Workers of 100. No GitHub Pages for ad or affiliate pages.

## What the owner must approve (Gate A)

1. Org `oriz-co`, repos without the `oriz-` prefix, main repo `site`.
2. The 18 categories and the repo tree in `00-org-prd.md` section 5, as the `taxonomy.yaml` draft.
3. Every tool only under `tools`, in 11 subcategories.
4. The 11 software hubs as `apps-*` repos served by the `apps` Worker.
5. Build rule: static or small free-server builds; everything else is a long guide page.
6. Stack: Astro plus React islands, shadcn/ui default, Starlight, Pagefind, `@vite-pwa/astro`, Copier.
7. Fork list and licenses; copyleft forks (IT-Tools GPL-3.0, BentoPDF AGPL-3.0) stay copyleft.
8. Worker table: 46 Workers (1 site, 18 hubs, 11 tools subcategories, 16 blog hubs), hard stop at 90.
9. Money: no card ever; only domain renewals, Play $25 once, Chrome $5 once.
10. Earning and ad approval plan: AdSense, fallback networks, affiliates with disclosure, donations.
11. Transfer and rename plan in `00-org-prd.md` section 6, after a private-data scan per repo.
12. The 5 previews (Gate B): site home, tools calculators, one blog hub, one guide page, PDF tools.
13. Fast build: queue at 1 repo per 10 s, waves of about 80 leaves (about 200 agents), up to 4 waves per workflow, 90 percent green gate.
14. Gate C reports after waves 1 and 2, then every 5; owner approval for any repo delete.
