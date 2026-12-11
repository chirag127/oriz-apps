# ORIZ org PRD, 00: org, rules and repo tree

Status: draft for owner approval. Date: 2026-12-12. Matches Round 7 (org form d304b8e1).
Stack detail: `01-stack.md`. Build waves and agent plan: `02-strategy-and-workflows.md`.

## 1. Goals

1. One public GitHub org, `oriz-co`, holds everything ORIZ. The owner is admin.
2. One main repo, `site`, holds the 18 category repos as submodules. Each category holds its sub and sub-subcategory repos.
3. Build only static sites or small free-server builds (Hono Worker plus Turso). Everything else is a long guide page.
4. Guide pages earn money: original long guides with comparisons, FAQ, affiliate links and ads.
5. Write the minimum code. Use shadcn/ui defaults and ready-made libraries. No styling work.
6. Good UX and full features. Every site is responsive and installable as a PWA.
7. Five previews first. Then a mass build as fast as real limits allow.

Non-goals: no paid plan, no card, no custom design system, no shop or family app in this org.

## 2. Hard rules

| ID | Rule |
| --- | --- |
| R1 | Types: `build` (static), `server-build` (Hono Worker plus Turso, free tier), `guide`, `later`. Nothing else. |
| R2 | Money: Rs 0. No card ever. Only allowed fees: own domain renewals, Google Play $25 once, Chrome Web Store $5 once. |
| R3 | Leaves are independent: no `../` imports, no parent CI, no parent secrets. They build and deploy alone. |
| R4 | Parents depend on children only (submodules, pinned npm packages). Never the other way. |
| R5 | Every tool of any topic lives under `tools`. Topic hubs link to it. |
| R6 | Repo names have no `oriz-` prefix: `oriz-co/<cat>`, `oriz-co/<cat>-<sub>`, `oriz-co/<cat>-<sub>-<subsub>`. |
| R7 | Public org: no family, shop, personal data, secrets or work names in any repo. |
| R8 | Workers: one per category hub, blog hub and tools subcategory. Total stays under 100. |
| R9 | Fork first. Keep the upstream license. Copyleft forks stay copyleft. |
| R10 | Repo creation runs through one throttled queue. Agents never create repos directly. |
| R11 | Deleting a repo, force-push or history rewrite needs owner approval. |
| R12 | Facts cite an official source. Unknown values are `null`. Affiliate links carry a disclosure. |

## 3. Stack summary

| Need | Choice | Tag |
| --- | --- | --- |
| Framework | Astro, static output; tools as React islands | [VERIFIED] <https://docs.astro.build/en/concepts/islands/> |
| UI | shadcn/ui default theme | [VERIFIED] <https://ui.shadcn.com/> |
| Guides and blogs | Starlight | [VERIFIED] <https://starlight.astro.build/> |
| Search | Pagefind | [LIKELY] <https://pagefind.app/> |
| PWA | `@vite-pwa/astro` | [LIKELY] <https://vite-pwa-org.netlify.app/frameworks/astro> |
| Server builds | Hono on Workers Free, Turso Free | [VERIFIED] limits below |
| Hosting | Cloudflare Workers static assets, free | [VERIFIED] <https://developers.cloudflare.com/workers/platform/limits/> |

Free limits that shape the plan [VERIFIED, same pages]: 100 Workers per account, 20,000 files per Worker version,
100,000 dynamic requests a day, static asset requests free. Turso Free: 100 databases, 5 GB, 500 M reads a month.
GitHub Pages bans commercial use, so ad and affiliate pages never go there [VERIFIED] <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>.

## 4. Worker count

| Group | Workers |
| --- | --- |
| `site` (home, settings, legal) | 1 |
| 18 category hubs | 18 |
| Blog hubs under `read-blog` (current 16) | 16 |
| 11 tools subcategories | 11 |
| Total | 46 of 100 |

Software hubs and server builds get no Worker of their own: they run inside the `apps` Worker or their category Worker. Headroom: 54 Workers. Blog hub count is [LIKELY] until `taxonomy.yaml` fixes it.
A CI check in `site` fails if the planned count passes 90.

## 5. Repo tree

Columns: repo, type, first items. Category and sub repos that hold children are umbrellas (submodules plus a generated index page).
Level 3 repos are created only when they get their first page. Phase tags are in `02-strategy-and-workflows.md`.

### 5.1 Root

| Repo | Type | First items |
| --- | --- | --- |
| site | build | Home, category map, settings, help, legal, grievance page (preview 1) |
| .github | build | Org profile, default health files, reusable CI |
| kit | build | Shared Astro layout, shadcn setup, `oriz.json` schema, Copier templates `leaf`, `guide`, `blog`, `umbrella` |
| taxonomy | build | `taxonomy.yaml`, the source of truth for the whole tree |

### 5.2 tools (every tool)

| Repo | Type | First items |
| --- | --- | --- |
| tools | build | Tools hub, Cmd+K search |
| tools-calculators | build | EMI, SIP, GST, income tax, BMI, age, percent (preview 2) |
| tools-converters | build | Units, JSON/CSV/YAML, color, time zones |
| tools-files | build | PDF merge, split, compress, view (preview 5; pdf.js, BentoPDF fork stays AGPL) |
| tools-media | build | Image compress and resize (Squoosh fork), audio and video trim (ffmpeg.wasm) |
| tools-text | build | Case, count, diff, slug (Omni-Tools fork) |
| tools-web-dev | build | Format, minify, encode, regex (IT-Tools fork, GPL) |
| tools-design | build | Whiteboard (Excalidraw fork), diagrams (draw.io fork) |
| tools-ai | build | In-browser models (Transformers.js) [LIKELY]; client-side keys only |
| tools-generators | build | Password, UUID, QR, lorem ipsum |
| tools-productivity | build | Timer, local notes (IndexedDB) |
| tools-security | build | Hash, encode, decode (CyberChef fork) |

### 5.3 Content categories

| Repo | Type | First items |
| --- | --- | --- |
| read | build | Read hub |
| read-blog | build | The 16 Astro blog hubs, one Worker each (preview 3: one hub) |
| read-guides | guide | Long guide template (preview 4: one guide page) |
| read-news | guide | Link-only publisher directory |
| watch | guide | Links to our YouTube channel, free streaming guides |
| play | build | Hub; small static browser games (forks) later |
| play-games | later | Forked static games |
| learn | guide | Hub |
| learn-exams | guide | Syllabus checklists, official links, exam tools link to `tools-calculators` |
| learn-courses | guide | Free course directory with comparisons |
| find | guide | "Best X for Y" directory pages with affiliate links |
| shop | guide | Affiliate comparison guides (Amazon, Cuelinks, EarnKaro) only |
| social | guide | Giscus comments setup guide, community links |
| money | guide | Hub |
| money-tax | guide | Income tax and GST explainers, link to calculators |
| money-invest | guide | Education only; broker referrals with disclosure |
| money-banking | guide | Savings, FD, cards, loans compared |
| health | guide | Hub |
| health-fitness | guide | Exercise basics, link to health calculators |
| health-food | guide | Nutrition basics, sourced |
| work | guide | Hub |
| work-careers | guide | Resume and interview guides |
| work-jobs | guide | Official job portal links only |
| civic | guide | Hub |
| civic-schemes | guide | Scheme guides with official links |
| civic-documents | guide | PAN, passport, voter ID checklists |
| civic-data | server-build | India in numbers; daily GitHub Actions snapshot to JSON |
| causes | guide | Registered charity links, ways to support ORIZ, donations |
| travel | guide | Hub |
| travel-holidays | build | Holiday list by state (dataset plus page) |
| travel-transport | guide | Official rail, air, bus links |
| home | guide | Cooking, pets, garden, repairs (subs created at first page) |
| tech | guide | Hub |
| tech-dev | guide | Git, CLI, open source basics |
| tech-ai | guide | Free AI tools compared, prompt guides |
| tech-hosting | guide | Free hosting compared, with hosting affiliates |
| personal | build | Public profile and project list from the catalog only; no private data |

### 5.4 apps and the 11 software hubs

| Repo | Type | First items |
| --- | --- | --- |
| apps | build | Apps hub, index of everything installable |
| apps-web | build | Current 10 tool apps, moved here |
| apps-mobile | later | Android wrappers of top PWAs (Play $25 once) |
| apps-desktop | guide | Best free desktop apps; our PWAs install on desktop |
| apps-extensions | later | Chrome extensions for top tools (Chrome $5 once) |
| apps-cli | later | Small CLIs on npm |
| apps-packages | build | Published `@oriz-co/*` packages from `kit` |
| apps-mcp | later | MCP servers for tools |
| apps-bots | later | Bots on Workers Free, only if under free limits |
| apps-games | later | Links to `play-games` builds |
| apps-datasets | build | Open datasets with official source and check date |
| apps-system | guide | OS tweaks, system utilities compared |

Any need for accounts, sync, payments or chat beyond Turso Free becomes a `guide` (R1).

## 6. Transfer and rename plan

Steps, one repo at a time through the queue:

1. Owner creates org `oriz-co` on GitHub Free in the browser (login needed).
2. Check each source repo for private data first (R7). Repos that fail stay on `chirag127`.
3. Transfer with `gh api -X POST repos/chirag127/<old>/transfer -f new_owner=oriz-co -f new_name=<new>` [LIKELY] <https://docs.github.com/en/rest/repos/repos#transfer-a-repository>.
4. GitHub redirects the old URL, web and git, after a transfer or rename [LIKELY] <https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository>.
   Redirects break if a new repo takes the old name, so never reuse an old name under `chirag127` [LIKELY].
5. Update `.gitmodules` URLs in parents, bump pointers, update npm `repository` fields and Worker names.
6. Packages: publish new names under `@oriz-co/*`; deprecate `@chirag127/*` with a pointer message (owner clicks Approve).

| Old repo | New repo | Note |
| --- | --- | --- |
| chirag127/oriz-root | oriz-co/site | Main repo |
| chirag127/oriz-apps | oriz-co/apps | Apps umbrella |
| chirag127/oriz-apps app repos (`oriz-<name>`) | oriz-co/apps-web-<name> | 10 tool apps; tools also move into `tools-*` leaves over time |
| chirag127/oriz-guides | oriz-co/read-blog | Shared blog code plus hubs |
| chirag127/oriz-blog-<slug> | oriz-co/read-blog-<slug> | 16 hubs |
| chirag127/oriz-kit | oriz-co/kit | Shared packages |
| other chirag127/oriz-* | oriz-co/<name without prefix> | Mapped in `taxonomy.yaml`; owner reviews the list |

The exact old repo list comes from `gh repo list chirag127 --limit 1000 | grep oriz-` at transfer time [GUESS until run].

## 7. Org profile and .github repo

- `oriz-co/.github` is public. `profile/README.md` holds the mission line, the 18-category map with links, the build rules, and the free and open promise [LIKELY] <https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/customizing-your-organizations-profile>.
- It holds default CODE_OF_CONDUCT, CONTRIBUTING, SECURITY, SUPPORT, FUNDING and issue and PR templates. A repo's own copy wins [VERIFIED] <https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file>.
- LICENSE is not inherited; every repo carries its own (MIT unless a fork) [LIKELY].
- It holds reusable CI workflows: install, lint, build, test, Pagefind index, Playwright smoke, axe, deploy.
- Pins (6 max [VERIFIED]): `site`, `tools`, `tools-calculators`, `tools-files`, `read-blog`, `kit`.
- Topics on every repo (20 max [LIKELY]): `oriz`, the category name, the type (`build`, `server-build`, `guide`).

## 8. Earning and ad approval (summary)

- Apply to AdSense with `site` plus a few finished guide hubs: original long content, privacy, terms, contact, about, no empty pages [LIKELY].
- Fallback networks if AdSense is slow or refuses: listed with checks in `02-strategy-and-workflows.md` [GUESS until checked].
- Affiliates: Cuelinks, EarnKaro, Amazon Associates India, software and hosting programs, broker referrals. Disclosure on every page.
- Donations: Ko-fi (0% on tips [VERIFIED by help page snippet]), GitHub Sponsors [GUESS].
- Ads load only after consent and only when `PUBLIC_ADS_ENABLED=true`. Tools stay light on ads.

## 9. Previews, then the fast build

Previews (owner approves before mass build): `site` home, `tools-calculators`, one Astro blog hub, one guide page, `tools-files` PDF tools.

Fastest safe plan within real limits:

1. Repo creation queue: GitHub secondary limits are about 80 content-creating requests a minute and 500 an hour [VERIFIED] <https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api>. Queue at 1 repo every 10 s (360 an hour), honor `Retry-After`. Levels 1 and 2 (about 110 repos [GUESS]) are created in under 30 minutes. Leaf repos follow wave by wave.
2. Agents: at most 256 at once per workflow and about 900 to 1,000 per workflow. One agent per leaf. Waves of about 80 leaves, about 200 live agents with skeptics and fixes (see `02-strategy-and-workflows.md` section 6).
3. Proxy rate limit: start at 64 parallel agents, raise while the error rate stays under 5 percent, back off on 429 [GUESS until measured].
4. Order: kit and templates, then leaves in parallel, then umbrella pointers, then `site` last.
5. Each leaf: one light skeptic check, at most one fix round. A manifest JSON tracks planned, created, built, green, failed. Reruns cover failed leaves only.
6. A template bug stops the wave; fix it once, then `copier update` the affected repos.

## 10. Open questions

- Is `oriz-co` free and created? The owner must do this in the browser.
- Exact list of `chirag127/oriz-*` repos to transfer.
- Proxy throughput numbers for the wave size.
- AdSense fallback networks that accept small Indian sites without a card.
