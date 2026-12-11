# ORIZ org PRD, 00: GitHub presence and repo tree

Status: draft for owner approval. Date: 2026-12-12.
Builds on PRD v2 (`../00-overview.md` to `../05-roadmap.md`). Where they differ, this file covers only the GitHub org; v2 still covers the site.

## 1. Goals

1. One public GitHub home for everything ORIZ, with a clear tree of umbrella repos.
2. Every category, sub and sub-subcategory is a repo. Users can browse the tree on GitHub and on oriz.in.
3. Build only what is static, runs in the browser, costs Rs 0 to host and can be open source.
4. Everything else becomes a guide page that links to the best existing tools.
5. Write as little own code as possible. Fork and wrap open-source projects first.
6. The owner approves this PRD and the workflow plan, then approves previews of a few sites, before any mass build.

Non-goals: no servers, no databases we run, no paid plans, no private repos for ORIZ, no custom design system.

## 2. Hard rules

| ID | Rule |
| --- | --- |
| R1 | Static only. Output is HTML, CSS, JS and WASM. No server code in any repo. |
| R2 | Rs 0. Hosting on GitHub Pages or Cloudflare Pages free tier. No card on file. |
| R3 | Public. Every repo is public with an OSI license. |
| R4 | Leaves build and run alone. No `../` imports, no parent CI, no parent secrets. |
| R5 | Parents depend only on children (submodules) and pinned npm packages. |
| R6 | Heavy server need means type `guide`, never `build`. |
| R7 | Every tool of any topic lives under `oriz-tools`. Topic hubs link to it. |
| R8 | Default shadcn/ui look. No custom styling beyond the shared theme tokens. |
| R9 | Fork first. Keep the upstream license. Copyleft forks keep their copyleft license. |
| R10 | No private data, family, secrets or work names in any repo. |
| R11 | Repo creation goes through one throttled queue, never from agents directly. |
| R12 | Deleting a repo is irreversible and always needs owner approval. |

## 3. Stack (minimum own code)

| Need | Choice | Tag |
| --- | --- | --- |
| Site framework | Astro, static output, islands only where needed | [VERIFIED] <https://docs.astro.build/en/concepts/islands/> |
| UI | shadcn/ui, default theme, Base UI base | [VERIFIED] <https://ui.shadcn.com/docs/cli> |
| No-JS pages | Plain `.astro` with shadcn theme tokens; no second UI kit | [LIKELY] |
| Guides and link pages | Starlight with Pagefind search | [VERIFIED] <https://starlight.astro.build/> |
| PWA | `@vite-pwa/astro`; Serwist only for custom service worker logic | [LIKELY] <https://vite-pwa-org.netlify.app/frameworks/astro> |
| Search across sites | Pagefind, plus a Cmd+K palette from shadcn `Command` | [LIKELY] <https://pagefind.app/> |
| Hindi | Astro i18n routing `/hi/`, after previews are approved | [LIKELY] <https://docs.astro.build/en/guides/internationalization/> |
| Tests | Vitest, Playwright smoke test, `@axe-core/playwright` | [LIKELY] |
| Repo generation | Copier template; `copier update` pushes fixes | [VERIFIED] <https://copier.readthedocs.io/en/latest/updating/> |
| Existing Vite forks | Keep as Vite SPA (Excalidraw, Omni-Tools) | [LIKELY] |

Fork sources (license checked with `gh api`, [VERIFIED] unless marked):

| Project | License | Used for |
| --- | --- | --- |
| Omni-Tools | MIT | text, converters, generators, web-dev |
| CyberChef | Apache-2.0 | security, encoding |
| Squoosh | Apache-2.0 | image compress and resize |
| pdf.js | Apache-2.0 | PDF viewer |
| Excalidraw | MIT | whiteboard |
| draw.io | Apache-2.0 | diagrams |
| IT-Tools | GPL-3.0 | dev tools (fork stays GPL-3.0) |
| BentoPDF | AGPL-3.0 | PDF tools (fork stays AGPL-3.0) |
| ffmpeg.wasm | MIT wrapper, LGPL core | audio and video (use LGPL core) [LIKELY] |

Guide-only, not forked: Stirling-PDF (needs a server), tldraw (custom license) [LIKELY].
Unchecked leads (nifkit, open-free-tools, SopKit): check LICENSE first [GUESS].

## 4. GitHub org

1. Org name: `oriz` if free, else `oriz-in`. Not checked yet [GUESS]. Owner: `chirag127`.
2. GitHub Free allows unlimited public repos; the tree fits easily [LIKELY].
3. Repo names up to 100 characters, lowercase, hyphen joined [LIKELY].
4. Topics: at most 20 per repo [LIKELY]. Every repo gets `oriz`, `oriz-<cat>`, and a type tag (`static-site`, `pwa`, `browser-tool`, `guide`, `extension`, `userscript`, `cli`, `npm`, `dataset`).
5. Pinned repos: 6 [VERIFIED]. Pin `oriz-root`, `oriz-tools`, and 4 flagship leaves (see section 8).
6. Hosting: GitHub Pages project site per leaf, deployed by an Actions workflow. Each site is limited to 1 GB, with soft limits of 100 GB a month and 10 builds an hour; an Actions deploy avoids the build limit [LIKELY] <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>
7. Main domain `oriz.in` is built by `oriz-root` and served by the existing `oriz-in` assets-only Cloudflare Worker, as in PRD v2. No new Worker, route or cron.
8. CI: GitHub-hosted runners are free for public repos [LIKELY]. Shared reusable workflows live in `oriz/.github`.
9. Rate limits: about 80 content-creating requests a minute and 500 an hour [VERIFIED] <https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api> . The queue creates at most 1 repo every 15 s (240 an hour), and honors `Retry-After`.

## 5. Repo levels and types

```text
oriz-root                              level 0, aggregates all
  oriz-<cat>                           level 1, category umbrella
    oriz-<cat>-<sub>                   level 2, sub umbrella (or leaf if small)
      oriz-<cat>-<sub>-<subsub>        level 3, sub-sub umbrella or leaf
        oriz-<cat>-<sub>-<subsub>-<x>  level 4, tool leaf (only under tools)
```

Type of each node in the tree below:

- `build`: we make it (static site, PWA, tool, extension, package, dataset).
- `guide`: a Starlight page that explains the task and links to the best tools, free first.
- `later`: planned, not in phase 1. The repo is not created until its phase starts.
- `umbrella`: holds children as submodules plus a generated index page.

Tier tag: `W1` contract and pilot, `W2` first tier after previews, `W3` later. Each tier runs as several waves of 20 to 50 leaves (`02-strategy-and-workflows.md`).
A node becomes a repo only when its wave starts. Until then it lives only in `taxonomy.yaml`.

## 6. Full repo tree

Columns: repo, type, wave, what to make first. Umbrellas are type `umbrella` and are created in the same wave as their first child.

### 6.1 oriz-tools (all tools of any topic)

| Repo | Type | Wave | Make first |
| --- | --- | --- | --- |
| oriz-tools | umbrella | W1 | Index of all tools, Cmd+K search |
| oriz-tools-calculators | umbrella | W1 | |
| oriz-tools-calculators-finance | build | W1 | EMI, SIP, GST, income tax (pilot leaf) |
| oriz-tools-calculators-health | build | W2 | BMI, BMR, water intake |
| oriz-tools-calculators-math | build | W2 | Percent, fraction, scientific |
| oriz-tools-calculators-date | build | W2 | Age, date difference, working days |
| oriz-tools-converters | umbrella | W2 | |
| oriz-tools-converters-units | build | W2 | Length, weight, temperature |
| oriz-tools-converters-data | build | W2 | JSON, CSV, YAML, XML (Omni-Tools fork) |
| oriz-tools-converters-color | build | W2 | HEX, RGB, HSL, OKLCH |
| oriz-tools-converters-time | build | W3 | Time zones, Unix time |
| oriz-tools-files | umbrella | W2 | |
| oriz-tools-files-pdf | build | W2 | Merge, split, view (pdf.js; BentoPDF fork stays AGPL) |
| oriz-tools-files-archive | build | W3 | Zip and unzip in the browser |
| oriz-tools-files-office | guide | W3 | Links to LibreOffice Online hosts, OnlyOffice |
| oriz-tools-media | umbrella | W1 | |
| oriz-tools-media-image | build | W1 | Compress, resize, convert (Squoosh fork, pilot WASM leaf) |
| oriz-tools-media-audio | build | W3 | Trim, convert (ffmpeg.wasm, LGPL core) |
| oriz-tools-media-video | build | W3 | Trim, GIF (ffmpeg.wasm, LGPL core) |
| oriz-tools-media-ocr | build | W3 | Image to text (Tesseract.js) [LIKELY] |
| oriz-tools-text | build | W1 | Case, count, diff, slug (Omni-Tools fork) |
| oriz-tools-webdev | build | W2 | Format, minify, encode, regex (IT-Tools fork, GPL) |
| oriz-tools-design | umbrella | W2 | |
| oriz-tools-design-whiteboard | build | W2 | Excalidraw fork (Vite SPA) |
| oriz-tools-design-diagrams | build | W3 | draw.io fork |
| oriz-tools-design-icons | guide | W3 | Links to Lucide, Iconify, Heroicons |
| oriz-tools-ai | umbrella | W2 | |
| oriz-tools-ai-local | build | W3 | In-browser models with WebGPU (Transformers.js) [LIKELY] |
| oriz-tools-ai-chat | guide | W2 | Best free chat tools, compared |
| oriz-tools-ai-image | guide | W3 | Best free image tools, compared |
| oriz-tools-generators | build | W2 | Password, UUID, QR, lorem ipsum |
| oriz-tools-productivity | umbrella | W3 | |
| oriz-tools-productivity-timer | build | W3 | Pomodoro, stopwatch (PWA, offline) |
| oriz-tools-productivity-notes | build | W3 | Local-only notes (IndexedDB) |
| oriz-tools-security | build | W2 | Hash, encode, decode (CyberChef fork) |
| oriz-tools-extensions | later | W3 | Browser extensions and userscripts for top tools |

### 6.2 Content umbrellas (mostly guides)

| Repo | Type | Wave | Make first |
| --- | --- | --- | --- |
| oriz-read | umbrella | W1 | |
| oriz-read-blog | build | W2 | Move the 16 blog hubs (Starlight blog) |
| oriz-read-guides | build | W1 | How-to template, glossary (pilot guide) |
| oriz-read-reviews | guide | W3 | Software reviews with links |
| oriz-read-newsletter | guide | W3 | Link-out to a free newsletter host |
| oriz-tech | umbrella | W2 | |
| oriz-tech-dev | guide | W2 | Git, CLI, open source basics |
| oriz-tech-ai | guide | W2 | Prompt guides, model notes |
| oriz-tech-security | guide | W2 | Account safety, password managers |
| oriz-tech-web | guide | W2 | Free hosting, domains, PWAs |
| oriz-tech-hardware | guide | W3 | Buying basics |
| oriz-learn | umbrella | W3 | |
| oriz-learn-courses | guide | W3 | Free course directory |
| oriz-learn-exams | guide | W3 | Syllabus checklists, official links |
| oriz-learn-study | guide | W3 | Study methods |
| oriz-learn-science | guide | W3 | Explainers |
| oriz-work | umbrella | W3 | |
| oriz-work-careers | guide | W3 | Resume and interview guides |
| oriz-work-jobs | guide | W3 | Official job portal links only |
| oriz-work-business | guide | W3 | Freelance and GST basics |
| oriz-money | umbrella | W2 | |
| oriz-money-tax | guide | W2 | Income tax, GST explainers; links to finance calculators |
| oriz-money-banking | guide | W3 | Savings, FD, cards, loans |
| oriz-money-invest | guide | W3 | Education only |
| oriz-money-insurance | guide | W3 | Basics |
| oriz-health | umbrella | W3 | |
| oriz-health-fitness | guide | W3 | Exercise basics |
| oriz-health-food | guide | W3 | Nutrition basics |
| oriz-health-conditions | guide | W3 | Sourced, with review dates |
| oriz-health-services | guide | W3 | Official helplines |
| oriz-home | umbrella | W3 | |
| oriz-home-cooking | guide | W3 | Recipes |
| oriz-home-pets | guide | W3 | Pet care |
| oriz-home-garden | guide | W3 | Balcony gardening |
| oriz-home-care | guide | W3 | Repairs, utilities |
| oriz-travel | umbrella | W3 | |
| oriz-travel-holidays | build | W3 | Holiday list by state (dataset + page) |
| oriz-travel-destinations | guide | W3 | Packing lists |
| oriz-travel-transport | guide | W3 | Official rail, air, bus links |
| oriz-civic | umbrella | W3 | |
| oriz-civic-schemes | guide | W3 | Scheme guides with official links |
| oriz-civic-documents | guide | W3 | PAN, passport checklists |
| oriz-civic-rights | guide | W3 | RTI, consumer rights |
| oriz-civic-elections | guide | W3 | Voter guides |
| oriz-causes | umbrella | W3 | |
| oriz-causes-give | guide | W3 | Registered charity links |
| oriz-causes-volunteer | guide | W3 | Volunteering links |
| oriz-causes-support | guide | W3 | Ways to support ORIZ |

### 6.3 Software form umbrellas

| Repo | Type | Wave | Make first |
| --- | --- | --- | --- |
| oriz-apps | umbrella | W3 | Index of PWAs and installable apps |
| oriz-apps-pwa | later | W3 | Wrap top tools as installable PWAs |
| oriz-apps-desktop | guide | W3 | Best free desktop apps |
| oriz-apps-mobile | guide | W3 | Best free F-Droid apps |
| oriz-data | umbrella | W1 | |
| oriz-data-taxonomy | build | W1 | `taxonomy.yaml` and `taxonomy.json` source of truth |
| oriz-data-datasets | later | W3 | Static JSON and CSV datasets |
| oriz-play | umbrella | W3 | |
| oriz-play-games | later | W3 | Small static browser games (forks) |
| oriz-find | guide | W3 | "Best tools for X" directory pages |
| oriz-dev | umbrella | W1 | Shared packages, not parents |
| oriz-dev-kit | build | W1 | Astro + Starlight + shadcn template (Copier) |
| oriz-dev-schema | build | W1 | `oriz-json-schema` npm package |
| oriz-dev-ui | build | W1 | Shared layout, nav, theme tokens package |
| oriz-me | umbrella | W3 | Profile and project list from catalog |

Server-heavy needs (accounts, sync, community, shop, chat bots, APIs) are `guide` only, under the closest topic. No repo builds them (R6).

## 7. Repo template contract

Three Copier templates in `oriz-dev-kit`: `leaf`, `umbrella`, `guide`. Agents fill in only the tool code. They never invent the repo layout.

Every repo has:

| File | Rule |
| --- | --- |
| `oriz.json` | The contract from PRD v2 03 section 3. Adds the fields `level`, `parent` and `wave`. CI checks it against the pinned `oriz-json-schema`. |
| `README.md` | Title, a one-line summary, a live link, the parent link, a "made with" list of forks and their licenses, and how to run it (`pnpm i && pnpm build`). |
| `LICENSE` | MIT by default. A fork keeps its upstream license. LICENSE is not inherited from `.github`, so the template adds it [LIKELY]. |
| `.github/workflows/ci.yml` | Calls the reusable workflow in `oriz/.github`: install, lint, build, unit test, static export check, Playwright smoke test, axe check. |
| `.github/workflows/pages.yml` | Deploys `dist/` to GitHub Pages with Actions. |
| `.copier-answers.yml` | Lets `copier update` push template fixes. |

Umbrellas also have `.gitmodules` (child URLs only, never upward) and a generated `index` page built from the children's `oriz.json`.
Required checks on `main`: CI green. Each change gets one skeptic review and at most one fix round.

## 8. Org profile and the .github repo

- The public `oriz/.github` repo holds `profile/README.md`: a one-line mission, the taxonomy map (category to sub links), the "static, free, open" rules, and the 6 pinned repos [VERIFIED].
- It also holds the default CODE_OF_CONDUCT, CONTRIBUTING, SECURITY, SUPPORT and issue and PR templates. A repo's own copy overrides them [VERIFIED].
- It holds the reusable CI workflows and the topic list.
- Pins: `oriz-root`, `oriz-tools`, `oriz-tools-calculators-finance`, `oriz-tools-media-image`, `oriz-tools-text`, `oriz-read-guides`.

## 9. Build plan and approval gates

Full plan: `02-strategy-and-workflows.md`. Summary:

1. Gate A: the owner approves this PRD set, the taxonomy and the workflow plan. No repo exists before this.
2. Top-down contract: templates, schema, CI and `taxonomy.yaml` (W1 dev repos).
3. Pilot (W1): finance calculators, text tools, image tools, one guide. The template is fixed from what fails.
4. Gate B: the owner approves previews of the pilot sites.
5. Then bottom-up in waves of 20 to 50: leaves first, umbrella pointers next, root last. Gate C: owner report after waves 1 and 2, then every 5 waves. Each batch is checked before the next one starts.
6. A manifest JSON tracks each repo: planned, created, built, green or failed. A rerun covers only the failed repos.
7. Backtrack with `git revert`, one repo at a time. If a template bug breaks a batch, the build stops, the template is fixed and the affected repos get `copier update`.

## 10. Open questions

- Is the org name `oriz` free? Check before Gate A.
- Pagefind Hindi stemming is not confirmed [GUESS].
- An official shadcn Astro install page is not confirmed [GUESS].
