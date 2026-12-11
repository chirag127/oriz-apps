# PRD 02: tools, apps and data

This file is in a public repo. It holds no private data and no secrets.
Parent plan: `../plan.md`. Status: draft for owner review.

## 1. Shared rules

- Hosting cost is ₹0. No card, no paid plan, no domain purchase.
- Default build: Next.js 16 static export (`output: 'export'`, `trailingSlash: true`) `[VERIFIED in repos]`.
- Public data: JSON in GitHub repos, read at build time. Live or private data: Hono API on a Worker (`oriz-api`) with Turso, behind kit adapters.
- PWA: Serwist (9.6.0 in `oriz-text`) `[VERIFIED]`. Netlify gets a weekly backup deploy.
- Umbrella repos: `oriz-<cat>-<sub>`. Tool URLs: `/tools/<cat>/<tool>/`.
- Each category gets 3 to 5 broad subcategories (owner request to merge).
- Ads: below the tool and its explainer. None on AI pages, none next to buttons, reserved slot height.

### 1.1 Browser-only rules (tools)

1. Files never leave the device. No upload for PDF, image or text work.
2. No network call during the tool run, except an AI tool that uses the user's own key.
3. Heavy work (PDF, OCR, codecs) runs in a Web Worker or WASM, so the page stays responsive.
4. Each tool page has: the tool, a short how-to, an FAQ, a privacy note and related tools.
5. Each tool works with JavaScript loaded from the same origin only. No third-party scripts except ads and analytics, loaded after the tool.
6. Limits are stated on the page (for example, max file size for the device) `[GUESS: 200 MB PDF]`.
7. Output downloads use `Blob` and a local file name. No server copy.

### 1.2 PWA offline rules

| Item | Rule |
| --- | --- |
| Precache | App shell, tool JS and WASM for each subcategory |
| Runtime cache | Stale-while-revalidate for data JSON; cache-first for fonts and icons |
| Offline page | Shows cached tools list |
| Ads, analytics | Network-only; never cached |
| Update | New version prompt; no silent reload during a tool run |
| Test | One Lighthouse PWA check and one airplane-mode test per site build |

## 2. tools (`/tools/`)

Level 1 repo `oriz-tools` (today's `oriz-apps` umbrella renamed). Worker `oriz-tools`.

### 2.1 Merged subcategories

| # | Sub | URL | Repo | Folds in today | OSS to reuse |
| --- | --- | --- | --- | --- | --- |
| 1 | calculators | `/tools/calculators/`, `/tools/converters/` | `oriz-tools-calculators` | general calculators, converters. Money, health and markets calculators are owned by other repos (`00-overview.md` section 10.1) and only listed here | `iib0011/omni-tools` (MIT) `[LIKELY]`, `Kabir5850/calctube` (MIT) `[VERIFIED in research]` |
| 2 | files | `/tools/files/` | `oriz-tools-files` | `oriz-documents` (pdf, invoice, resume), `oriz-images` | `storytold/pdfcraft` (MIT or Apache-2.0) `[VERIFIED in research]`, `pdf-lib` (MIT) `[VERIFIED]`, `squoosh` (Apache-2.0) `[VERIFIED]` |
| 3 | text-dev | `/tools/text-dev/` | `oriz-tools-text-dev` | `oriz-text`, `oriz-dev-tools` | `omni-tools` (MIT) `[LIKELY]`, `CyberChef` (Apache-2.0) `[VERIFIED]` |
| 4 | generators-seo | `/tools/generators-seo/` (hub) | `oriz-tools-generators-seo` | `oriz-design`, seo, QR and name generators | none |

The list of subs is owned by `00-overview.md` section 10. Design lives in `generators-seo`, not in `text-dev`.

Avoid: `CorentinTh/it-tools` (GPL-3.0) `[LIKELY]`, BentoPDF (AGPL-3.0) `[VERIFIED]`.

URL scheme: `00-overview.md` section 7.2. Tool URLs keep the short group names (`/tools/text/`, `/tools/images/`, `/tools/documents/pdf/`, `/tools/money/`, `/tools/markets/`). Sub hubs (`/tools/files/`, `/tools/text-dev/`) only list tools. This avoids a second redirect wave.

### 2.2 Tool list mapped from current apps

Route names come from `git ls-files` of each app `[VERIFIED]`. `privacy` and `settings` pages become site pages, not tools.

#### files (from `oriz-documents`, `oriz-images`)

| Today | New URL |
| --- | --- |
| `/pdf/merge`, `split`, `compress`, `rotate`, `reorder`, `delete-pages`, `extract-pages` | `/tools/documents/pdf/<tool>/` |
| `/pdf/encrypt`, `decrypt`, `sign`, `redact`, `watermark` | `/tools/documents/pdf/<tool>/` |
| `/pdf/extract-text`, `extract-images`, `pdf-to-images`, `images-to-pdf` | `/tools/documents/pdf/<tool>/` |
| `/pdf/fill-forms`, `ocr-fields`, `summarize` (AI, no ads) | `/tools/documents/pdf/<tool>/` |
| `/invoice/` | `/tools/documents/invoice/` |
| `/resume/` | `/tools/documents/resume/` (also listed in `work`) |
| `/images/compress`, `resize`, `crop`, `convert`, `exif` | `/tools/images/<tool>/` |
| `/images/passport-photo`, `background-remove`, `ocr`, `alt-text`, `generate` | `/tools/images/<tool>/` (alt-text, generate are AI) |
| `/images/qr`, `qr-scan` | `/tools/images/<tool>/` |

Count of names in the rows above: 19 PDF, 2 documents, 12 image tools. Recount against `git ls-files` before the redirect list is built `[GUESS until rechecked]`.

#### text-dev (from `oriz-text`, `oriz-dev-tools`)

New URLs: `/tools/text/<x>/` and `/tools/dev-tools/<x>/`.

| Group | Tools (today `/text/<x>/` or `/dev-tools/<x>/`) |
| --- | --- |
| Text basics | word-counter, case-converter, text-cleaner, line-tools, find-replace, text-diff, slug-generator, lorem-ipsum, unicode-inspector, fancy-text, readability |
| Text editor | markdown-editor |
| Language | translate, transliterate, language-detector, text-to-speech |
| AI writing (no ads) | rewriter, summarizer, writing-assistant, headline-ideas, name-generator |
| Encode | base64, url-encode, hash, jwt, uuid |
| Data formats | json, json-to-ts, convert, sql, diff |
| Time and network | timestamp, cron, subnet |
| Other | regex, diagram, value-score |

Count of names: 21 text, 16 dev tools `[GUESS until rechecked]`.

#### generators-seo (from `oriz-design`)

| Today `/design/<x>/` | New |
| --- | --- |
| color, palette, image-palette, gradient, contrast, color-blind | `/tools/design/<x>/` |
| type-scale, font-pairs, scale, radius, shadow | `/tools/design/<x>/` |
| favicon, brand-kit | `/tools/design/<x>/` |
| new: serp-preview, robots-check, meta-tags, sitemap-check | `/tools/seo/<x>/` (later) |

Count: 13 design, 4 new SEO.

Old tool rows: 19 + 2 + 12 + 21 + 16 + 13 + 8 money + 13 markets = 104, which matches the "104 old tool rows" in `plan.md` and PRD 06 `[GUESS until rechecked]`.

#### calculators (listing; owners in `00-overview.md` section 10.1)

| Group | Tools | URL |
| --- | --- | --- |
| Money (code in `oriz-money`) | sip, fd, ppf, income-tax, gst `[LIKELY: plan list]`, net-worth, risk-profile, wealth-projection | `/tools/money/<x>/` |
| Markets (code in `oriz-markets`) | xirr, mf-overlap, rebalance, dividend-yield, expense-ratio, portfolio-lab, screener, watchlist, mmi, ipo, factsheet, brokers; `nifty-signal` dropped (SEBI, PRD 04 section 2.2) and its URL 301s to `/tools/markets/` | `/tools/markets/<x>/` |
| Health (new) | bmi, bmr, tdee, due-date | `/tools/health/<x>/` |
| General (new) | percentage, age, date-diff, discount, loan-emi | `/tools/calculators/<x>/` |
| Converters (new) | units, acre-bigha, number-to-words, currency-format | `/tools/converters/<x>/` |

Glossary pages in `oriz-money` and `oriz-markets` move to `/learn/` or stay as category pages; they are not tools.

Not tools: `oriz-cards` goes to `/money/cards/`, `oriz-learning` to `/learn/`, `oriz-play` stays `/play/`.

### 2.3 Tools acceptance criteria

- [ ] Every listed tool loads at its new URL, and the old URL 301s straight to it.
- [ ] No network request carries user file bytes (checked in DevTools for 5 sample tools).
- [ ] Each tool works offline after one visit.
- [ ] Lighthouse mobile: Performance 90+, Accessibility 95+ on 5 sample tools `[GUESS targets]`.
- [ ] Ads never render on AI tool pages.
- [ ] Each page has title, description, canonical, FAQ schema and breadcrumbs.
- [ ] Forked code keeps its LICENSE and NOTICE; credits on the about page.
- [ ] One Worker version stays under 20,000 files `[VERIFIED limit]`.
- [ ] SEBI review of screener, mmi and watchlist: no buy, sell or hold words, no signals, no live prices, and no broker link on the same page (PRD 04 section 2.2). Banned-word lint passes on `/tools/markets/`.

## 3. apps (`/apps/`)

Level 1 repo `oriz-apps` (new, after the umbrella rename; see 3.4). Worker `oriz-apps`. Apps are repeat-use and keep data on the device (IndexedDB), with optional sync through `oriz-api` after sign-in.

### 3.1 Merged subcategories

| # | Sub | URL | Repo | Folds in | OSS to reuse |
| --- | --- | --- | --- | --- | --- |
| 1 | productivity | `/apps/productivity/` | `oriz-apps-productivity` | tasks, kanban, pomodoro, notes, whiteboard | `mtrong100/Kanban-Board` (MIT) `[LIKELY]`, `taniarascia/takenote` (MIT) `[LIKELY]`, `excalidraw` (MIT) `[VERIFIED]` |
| 2 | ai | `/apps/ai/` | `oriz-apps-ai` | chat, prompt-lab, AI tutor link | `@chirag127/oz-ai` (own) |
| 3 | get-apps | `/apps/get-apps/` | `oriz-apps-get-apps` | extensions, CLIs, PWA install guides | PWABuilder `[VERIFIED in oriz-documents]` |

### 3.2 Apps rules

- Local-first: works fully without sign-in. Sync is opt-in.
- AI apps use the user's own key, stored only in the browser. No ads on AI pages.
- Export and import as JSON on every app. No lock-in.
- Extensions and CLIs are link-out pages to stores and releases.

### 3.3 Apps acceptance criteria

- [ ] Each app works offline and keeps data after reload.
- [ ] Export then import restores the same data.
- [ ] Signed-in sync writes go only through the kit `SyncPort` (PRD 05 section 9).
- [ ] Install guide covers Android, iPhone and desktop.

### 3.4 Rename sequence for `oriz-apps`

GitHub redirects an old repo name to the renamed repo, but only until a new repo takes the old name `[LIKELY]`. So:

1. Rename `chirag127/oriz-apps` to `chirag127/oriz-tools` on GitHub.
2. In `oriz-root`, update `.gitmodules` (`apps/` path and URL to `oriz-tools`), run `git submodule sync`, commit and push. Optionally move the folder from `apps/` to `tools/` in the same commit.
3. Update every link to `oriz-apps` in READMEs, AGENTS.md, okf notes, CI and Worker names. Grep for `oriz-apps` until no hit is left.
4. Wait until all clones and CI jobs use the new URL (at least one full release).
5. Only then create the new `chirag127/oriz-apps` repo. From that moment the old redirect is gone.

## 4. data (`/data/`)

Level 1 repo `oriz-data`. Worker `oriz-data`.

### 4.1 Merged subcategories

| # | Sub | URL | Repo | Folds in | OSS to reuse |
| --- | --- | --- | --- | --- | --- |
| 1 | india | `/data/india/` | `oriz-data-india` | districts, mandi prices, dashboards | `observablehq/framework` (ISC) `[VERIFIED]`, ECharts (Apache-2.0) `[VERIFIED]` |
| 2 | markets | `/data/markets/` (tools stay `/tools/markets/`) | `oriz-data-markets` (was `oriz-markets`) | NAV, index, IPO data | own code |
| 3 | datasets-apis | `/data/datasets/` | `oriz-data-datasets` | dataset directory, public JSON, MCP docs | `evidence-dev/evidence` (MIT) `[LIKELY]` |

### 4.2 Data pipelines

| Feed | Source | Licence or terms | Job | Output |
| --- | --- | --- | --- | --- |
| Mutual fund NAV | AMFI public NAV text file | Public, check terms `[LIKELY]` | Daily GitHub Action | `navs/<date>.json` |
| Index levels | Public end-of-day files | Check each exchange's terms `[GUESS]`; no scraping of live pages | Daily | `indices.json` |
| IPO calendar | Exchange public lists | Check terms `[GUESS]` | Daily | `ipo.json` |
| India datasets | data.gov.in API | GODL, attribution required `[VERIFIED]` | Weekly | `india/<dataset>.json` |
| Holidays | Official gazette lists | Public `[LIKELY]` | Yearly | `holidays.json` |

Pipeline rules:

1. Fetch in GitHub Actions, validate with a JSON schema, commit only on change.
2. A failed fetch keeps the last good file and opens an issue. No silent empty file.
3. Each file has `source`, `licence`, `fetched_at` and `attribution` fields.
4. Pages show the GODL attribution line and the data date.
5. The API key for data.gov.in lives in CI secrets only.
6. Market data is delayed end-of-day only. Pages say "not investment advice".

### 4.3 APIs

- Static JSON API: files served from the Worker at `/data/api/<name>.json`, with CORS open and a cache header.
- Live or private data: `oriz-api`. The only API spec is PRD 05 section 10. Apps sync through `/v1/sync` with `site` and `kind` fields; a watchlist is a `saved` sync item, so no extra route.

### 4.4 Data acceptance criteria

- [ ] Terms for AMFI, each exchange file and the IPO list are checked and linked in this file before the first job runs.
- [ ] Daily jobs run green for 7 days in a row.
- [ ] Every data page shows source, licence and date.
- [ ] Schema check fails the job on bad data.
- [ ] Static JSON loads with CORS from another origin.
- [ ] `oriz-api` rejects calls without a valid token.
- [ ] No NCERT or OpenStax content copied `[VERIFIED rule]`.

## 5. Open questions

1. Keep short tool paths inside merged repos? Recommended: yes.
2. Move `resume` under `work` too, or only cross-link? Recommended: cross-link.
3. Which market feeds allow reuse? Needs a terms check before build `[GUESS]`.
