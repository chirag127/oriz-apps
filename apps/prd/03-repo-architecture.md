# oriz.in PRD v2, 03: repo architecture

Draft for owner review. Written 2026-12-12. Public repo: no private data, no secrets.
Category and sub names come from `00-overview.md` section 10. This file does not restate that table.
If 00 changes a name, 00 wins and this file follows.

Tags: `[VERIFIED]` official page or repo files. `[LIKELY]` search summary or one source. `[GUESS]` planner judgment.

## 1. Goals

| # | Goal | Done when |
| --- | --- | --- |
| R1 | Every repo the owner makes gets a page on oriz.in | A repo with a valid `oriz.json` shows at `/<category>/<slug>/` within one scheduled run |
| R2 | Leaves are independent | Each leaf builds, tests and deploys from a plain clone, with no parent checked out |
| R3 | Parents depend on children only | No leaf file imports, reads or links a parent path |
| R4 | One top repo | `oriz-root` builds the full catalog from its submodules alone |
| R5 | ₹0 to run | Only free GitHub, npm and Cloudflare features are used |
| R6 | Easy exit | Catalog is plain JSON plus static pages; a host swap needs no redesign |

## 2. Layout: polyrepo with submodules, three levels

A monorepo is rejected: it breaks R2 and R3. `[VERIFIED trade-off, research notes]`

```text
oriz-root                      level 0: top repo, aggregates all
  oriz-<cat>                   level 1: one umbrella per category
    oriz-<cat>-<sub>           level 2: one umbrella or leaf per sub
      <leaf repo>              level 3: any product repo
```

- Level 1 names: `oriz-` plus the category slug from 00 section 10 (for example `oriz-read`, `oriz-tools`).
- Level 2 names: `oriz-<cat>-<sub>` (for example `oriz-tools-files`, `oriz-read-blog`).
- Level 3: any repo name. Its place comes from its `oriz.json`, not its name.
- Submodule folder name equals the slug. Folder, URL path, menu label key and sitemap name use the same slug.
- A small sub may be a leaf at level 2. It becomes an umbrella only when it gets a second child.
- Shared code is not a parent. It ships as npm packages (section 6), so leaves pin a version.

### 2.1 Dependency rules

| From | May depend on | Must not |
| --- | --- | --- |
| Leaf | Pinned npm packages, its own data | Parent paths, `../`, parent CI, parent secrets |
| Umbrella | Its child submodules, shared packages | Sibling umbrellas, oriz-root |
| oriz-root | All level 1 umbrellas | Nothing above it |

CI check in every repo: fail on any `../` import that leaves the repo, and on any `.gitmodules` URL that points upward.

## 3. Leaf contract: `oriz.json`

Every repo that should appear on oriz.in has `oriz.json` at its root. It is the only thing the parents read.

```json
{
  "$schema": "https://oriz.in/schema/oriz.v1.json",
  "schemaVersion": 1,
  "slug": "pdf-merge",
  "category": "tools",
  "sub": "files",
  "type": "web",
  "title": "PDF merge",
  "summary": "Merge PDF files in the browser. Files never leave the device.",
  "tags": ["pdf", "offline"],
  "status": "live",
  "links": {
    "site": "https://oriz.in/tools/files/pdf-merge/",
    "repo": "https://github.com/chirag127/oriz-pdf-merge",
    "install": [{ "channel": "pwa", "url": "https://oriz.in/tools/files/pdf-merge/" }]
  },
  "license": "MIT",
  "index": true
}
```

### 3.1 Fields

| Field | Rule |
| --- | --- |
| `schemaVersion` | Integer. Breaking change bumps it; root reads all supported versions |
| `slug` | Lowercase, `a-z0-9-`, unique inside its sub. Never renamed after launch |
| `category`, `sub` | Must match a row in 00 section 10 |
| `type` | One of: `web`, `pwa`, `tool`, `android`, `flutter`, `desktop`, `extension`, `userscript`, `cli`, `mcp`, `npm`, `pypi`, `dataset`, `bot`, `guide`, `blog`, `game`, `api` |
| `tags` | Up to 5. Same rule as one category plus tags `[LIKELY, Play rule]` |
| `status` | `idea`, `beta`, `live`, `archived` |
| `links.install` | One entry per channel: `pwa`, `github-release`, `fdroid`, `play`, `amo`, `edge`, `chrome`, `ms-store`, `greasyfork`, `npm`, `pypi` |
| `index` | `false` keeps the page `noindex`. Root also forces `noindex` until the gate in section 5.3 passes |

Paid channels (`play`, `chrome`) appear only after owner approval, since they need a card. `[VERIFIED for Play fee]`

### 3.2 Schema package

- JSON Schema lives in the `oriz-json-schema` npm package and at `https://oriz.in/schema/oriz.v1.json`.
- Every leaf CI validates its own file with that pinned package. No network call to a parent.
- Leaf templates (section 7) ship a starter `oriz.json`.

## 4. Discovery: every new repo gets pages

1. Owner adds topics `oriz` and `oriz-<category>` to the new repo.
2. A scheduled Action in `oriz-root` (daily, off-peak minute) lists owner repos with topic `oriz` through the GitHub REST API, 100 per page `[LIKELY]`.
3. For each repo not yet a submodule, it fetches `oriz.json`, validates it, and runs the privacy scan (section 8).
4. On pass, it opens one PR in the right umbrella that adds the submodule at `<sub>/<slug>`, and one PR in `oriz-root` that bumps the umbrella pointer.
5. The owner merges. The reviewed `.gitmodules` list, not the topic search, is the source of truth.
6. On fail, the Action opens an issue in the leaf repo with the error. It never edits the leaf.

Repos without `oriz.json` but with the topic get an issue asking for one. Repos with neither are ignored.

## 5. Aggregation and pages

### 5.1 Build

- `oriz-root` CI: `git submodule update --init --recursive --depth 1`.
- A script walks the tree, reads every `oriz.json`, and writes `catalog.json` (one array, sorted by category, sub, slug).
- Category, sub and repo pages build from `catalog.json`. No live API call at runtime.
- Leaf site content is not rebuilt by root. Each leaf deploys itself; root only links or routes to it.

### 5.2 Pages each repo gets

| Page | Path |
| --- | --- |
| Repo page | `/<hub>/<sub>/<slug>/` (tools keep `/tools/<group>/<tool>/`, per 00 section 11) |
| Listed in sub hub | `/<category>/<sub>/` |
| Listed by type | `/apps/get-apps/<type>/` for installable types |
| Listed by tag | `/tags/<tag>/` |
| Sitemap | Child sitemap per category and per type, real git `lastmod` |

Repo page holds: title, summary, install buttons per channel, repo link, license, last release, and README excerpt.
JSON-LD type by `type`: `WebApplication`, `SoftwareApplication`, `SoftwareSourceCode`, `Dataset` or `BlogPosting`.

### 5.3 Index gate

A repo page stays `noindex` until it has a summary of at least 40 words written by the owner and one real asset (release, live site or dataset file). This guards against Google's scaled content abuse policy. `[VERIFIED policy; 40 words GUESS]`

### 5.4 Pointer bumps

- Leaf release workflow sends `repository_dispatch` to its umbrella. Umbrella bumps the pointer, then dispatches to `oriz-root`. Payload stays under 10 top-level keys `[LIKELY]`.
- Dispatch uses a fine-grained token stored as a secret in the leaf. Leaves without it still work; they are picked up weekly.
- Renovate `git-submodules` manager, enabled explicitly, runs weekly as a safety net only (beta, off by default). `[VERIFIED docs.renovatebot.com]`

## 6. Shared packages (not parents)

| Package | Holds |
| --- | --- |
| `@oriz/tokens` | Colors, spacing, type scale |
| `@oriz/ui` | Header, footer with the 9 site pages from 00 section 7.2, layout, JSON-LD component |
| `@oriz/kit` | Ports and adapters (auth, sync, billing, analytics). Leaves import ports only |
| `oriz-json-schema` | Schema and validator CLI |

- Public npm, free for public packages `[LIKELY]`. Semver. Leaves pin exact versions; Renovate groups updates.
- Source lives in `oriz-kit` (a leaf like any other). It builds and publishes alone.

## 7. Leaf templates

GitHub template repos, one per common type. Each is a working, independent project.

| Template | Stack | Deploys to |
| --- | --- | --- |
| `oriz-template-content` | Astro, `@oriz/ui` | Cloudflare Workers static assets |
| `oriz-template-tool` | Vite + React | Own Worker, mounted at its path |
| `oriz-template-android` | Kotlin + Compose, or Capacitor | GitHub Releases, F-Droid |
| `oriz-template-flutter` | Flutter | GitHub Releases, PWA build |
| `oriz-template-desktop` | Tauri 2 | GitHub Releases, Microsoft Store (free individual flow) |
| `oriz-template-extension` | WXT, MV3 `[GUESS]` | Firefox AMO, Edge Add-ons |
| `oriz-template-cli` | Node or Python | npm or PyPI |
| `oriz-template-mcp` | Node MCP server | npm |
| `oriz-template-bot` | Hono on Workers | Cloudflare Workers free |
| `oriz-template-dataset` | JSON or CSV plus schema | GitHub repo, read at build time |

Every template includes: `oriz.json`, `LICENSE` (MIT), `AGENTS.md`, CI (build, test, lint, schema check, privacy scan), release workflow with dispatch, and a README section "Run alone".
Framework choices follow the frameworks research; existing Next.js leaves stay until next edited.

## 8. Safety

- Privacy scan in leaf CI and again in root before aggregation: no secrets, no work email domains, no local user paths, no work names, no family or personal data.
- Root drops any entry that fails and opens an issue. It never publishes a failing entry.
- Secrets live only in each repo's Actions secrets or Worker secrets.
- Commit identity: the owner's noreply address.

## 9. CI cost and limits

- Standard runners in public repos are free `[LIKELY]`.
- Free plan limits: 20 concurrent jobs, 6 h per job, 256 matrix jobs, 1,000 `GITHUB_TOKEN` requests per hour per repo `[VERIFIED docs.github.com/en/actions/reference/limits]`.
- Stagger cron minutes per umbrella. Use `concurrency` groups so pointer bumps queue, not race.
- Shallow clones (`--depth 1`) everywhere in root.

## 10. Hosting map

- Each leaf web project deploys its own Worker. Root routes `oriz.in/<category>/*` to the right Worker, so URLs never change.
- Limits: 20,000 files per Worker version, 100 Workers per account on Free `[VERIFIED]`. Split a Worker before about 18,000 files.
- Root stops at 70% of any limit and tells the owner (00 section 6).

## 11. Migration from today

1. Publish `oriz-json-schema` and add `oriz.json` to every existing repo.
2. Create missing level 1 umbrellas from 00 section 10. Move current repos under them as submodules.
3. Turn on discovery (section 4) in report-only mode for two weeks, then PR mode.
4. Build category and repo pages from `catalog.json`. Check old and new URL sets match; 301 any change once.
5. Publish templates. New repos start from a template only.

## 12. Open questions

- Should level 2 subs always be umbrellas, or only when they have 2 or more children? Recommended: only at 2 or more.
- Dispatch token scope: one token per umbrella, or a GitHub App (free)? Recommended: GitHub App, fewer secrets.
- Index gate word count: 40 is a guess. Owner to confirm.

## 13. Sources

- Research notes, 2026-12-12: repo-architecture, app-types, frameworks, seo-ai, hosting-costs (owner's local research folder).
- <https://docs.github.com/en/actions/reference/limits>
- <https://docs.renovatebot.com/modules/manager/git-submodules/>
- <https://developers.cloudflare.com/workers/platform/limits/>
- <https://support.google.com/googleplay/android-developer/answer/6112435>
- <https://developers.google.com/search/docs/essentials/spam-policies>
