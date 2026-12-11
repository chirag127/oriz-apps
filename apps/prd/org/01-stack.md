# 01. Stack: chosen tools per job

Status: draft for owner approval. Date: 2026-12-12.
Source notes: research notes `stack-minimal-code.md` and `ux-pwa.md` (2026-12-12, kept outside the repo).

Goal: write as little ORIZ code as possible. Every site is static, runs in the browser,
costs ₹0 to host and is open source. We reuse libraries and fork open-source projects first.

## 1. Rules

1. No server code. Any job that needs a server becomes a guide-and-links page (section 5).
2. Default look only. shadcn/ui default theme, no custom CSS.
3. Fork or wrap before writing. A tool is one island that wraps a library.
4. One shared Copier template set (`oriz-dev-kit`). Leaves copy it and never invent the structure.
5. Licenses: MIT and Apache-2.0 are preferred. GPL-3.0 and AGPL-3.0 forks are allowed,
   because ORIZ is public, but the fork keeps the same license and a source link.
6. Every fact below carries a tag: [VERIFIED], [LIKELY] or [GUESS].

## 2. Chosen stack per job

| Job | Choice | Why | Tag |
| --- | --- | --- | --- |
| Site framework | Astro | Static output by default; JS ships only in islands. <https://docs.astro.build/en/concepts/islands/> | [VERIFIED] |
| App-like fork | Vite SPA | Only when the fork is already Vite (Excalidraw, Omni-Tools). <https://vite.dev/guide/static-deploy> | [VERIFIED] |
| Interactive UI | shadcn/ui, Base UI base | MIT. CLI v4 supports Base UI, Radix, React Aria. Base UI is the default since July 2026. <https://ui.shadcn.com/docs/cli> | [VERIFIED] |
| Zero-JS pages | Plain `.astro` with the shadcn theme tokens (Tailwind) | No second UI kit, so one default look (R8). DaisyUI dropped. | [LIKELY] |
| Docs, guides, hubs | Starlight | MIT, Astro native, Pagefind search, i18n, dark mode. <https://github.com/withastro/starlight> | [VERIFIED] license, [LIKELY] features |
| Next.js site (rare) | Fumadocs | MIT. Only if a fork is Next.js. <https://github.com/fuma-nama/fumadocs> | [VERIFIED] |
| Search | Pagefind | Static index built after the site build; loads only needed chunks. <https://pagefind.app/> | [LIKELY] |
| Command palette | shadcn `Command` (cmdk) on Pagefind | Cmd+K jump across pages with no server. | [LIKELY] |
| PWA | `@vite-pwa/astro` (vite-plugin-pwa) | Documented Astro path, 2026 release. <https://www.npmjs.com/package/vite-plugin-pwa> | [LIKELY] |
| Custom service worker | Serwist | Maintained Workbox fork. Only when needed. <https://github.com/serwist/serwist> | [LIKELY] |
| i18n | Astro i18n routing (`/hi/...`), Starlight i18n | Built in. English first, Hindi for top tools after previews. <https://docs.astro.build/en/guides/internationalization/> | [LIKELY] |
| Accessibility checks | `@axe-core/playwright` in CI | Per leaf. UI primitives give keyboard and ARIA support. | [LIKELY] |
| Tests | Vitest (unit), Playwright (smoke) | Common Vite-based defaults. | [LIKELY] |
| Hosting | GitHub Pages per leaf; `oriz.in` on the existing `oriz-in` assets-only Worker | Free static hosting. GitHub Pages: 1 GB per site, about 100 GB/month soft bandwidth. No new Worker. | [LIKELY] |
| CI | GitHub Actions reusable workflows in `oriz/.github` | Free runners for public repos. | [LIKELY] |
| Repo template | Copier | `copier update` pushes template fixes into existing repos. <https://copier.readthedocs.io/en/latest/updating/> | [VERIFIED] |

Astro repo license reads NOASSERTION in the GitHub API; the core package is MIT. [LIKELY]
No measured bundle-size benchmark between Astro, Next.js export and Vite was found. [VERIFIED: none found]

## 3. The `oriz-dev-kit` template

Copier templates `leaf`, `guide` and `umbrella` live in the `oriz-dev-kit` repo. The existing
`chirag127/oriz-kit` holds the shared `@chirag127/*` npm packages and is not the template.

- Astro + Starlight + shadcn/ui (Base UI) + Pagefind + `@vite-pwa/astro`.
- Shared layout: breadcrumbs that follow the umbrella tree, category cards,
  phone bottom bar (Home, Tools, Search, Guides), system dark mode, 16px base text,
  visible focus rings. [GUESS, design default]
- One `src/tool/` island slot. The leaf author fills only this slot and the page text.
- Scripts: `install`, `lint`, `build`, `test`, `check:static`, `test:smoke`.
- Caching: precache the app shell and tool JS; cache large WASM at runtime;
  show a "works offline" badge. [GUESS]

## 4. Libraries and forks per Tools subcategory

License values: [VERIFIED] via `gh api repos/<owner>/<repo>` on 2026-12-11, unless tagged otherwise.

| Tools subcategory | Fork first | Libraries to wrap | License | Notes |
| --- | --- | --- | --- | --- |
| calculators | Omni-Tools (iib0011/omni-tools) math tools | plain TS; decimal libs where needed | MIT | Mostly small own islands. Lib choice [GUESS]. |
| converters | Omni-Tools | unit and format converters inside Omni-Tools | MIT | Units, colors, data formats. |
| files (PDF) | BentoPDF (alam00000/bentopdf) | pdf.js (mozilla/pdf.js) | AGPL-3.0 / Apache-2.0 | BentoPDF fork stays AGPL. pdf.js for viewing. |
| files (archives, other) | none chosen | browser libs, to be checked | [GUESS] | Check each license before use. |
| media (images) | Squoosh (GoogleChromeLabs/squoosh) | its WASM codecs | Apache-2.0 | Compress, resize, convert. |
| media (audio, video) | none | ffmpeg.wasm (ffmpegwasm/ffmpeg.wasm) | MIT wrapper; core LGPL or GPL | Use the LGPL core build. [LIKELY] Large WASM, runtime cache. |
| text | Omni-Tools, CyberChef | text recipes from both | MIT / Apache-2.0 | Case, diff, count, clean. |
| web-dev | Omni-Tools, CyberChef; IT-Tools as copyleft alt | JSON, encoders, formatters | MIT / Apache-2.0 / GPL-3.0 | IT-Tools fork must stay GPL-3.0. |
| design (whiteboard) | Excalidraw (excalidraw/excalidraw) | Excalidraw package | MIT | Vite SPA fork. |
| design (diagrams) | draw.io (jgraph/drawio) | none | Apache-2.0 | Static web build. |
| ai | none | in-browser models only (library to be checked) | [GUESS] | Anything needing hosted models becomes a guide page. |
| generators | Omni-Tools | QR, password, UUID, lorem | MIT | |
| productivity | none chosen | small own islands, local storage | [GUESS] | Timers, lists, notes, all local. |
| security | CyberChef (gchq/CyberChef) | Web Crypto API | Apache-2.0 | Hashing, encoding, encryption. |

Unchecked leads (third-party claims only): nifkit, open-free-tools, SopKit, said to be MIT. [GUESS]
Read their LICENSE files before any use.

## 5. Guide-and-links pages instead of builds

These jobs need a server, a paid API or a non-open license. ORIZ makes one Starlight page
each that explains the task and links to the best existing tools.

| Job | Why not built | Link to |
| --- | --- | --- |
| Full PDF suite with server OCR | Stirling-PDF is open core and needs a server [VERIFIED] | Stirling-PDF, BentoPDF (our fork) |
| Infinite canvas SDK | tldraw has a custom license [LIKELY] | tldraw, Excalidraw (our fork) |
| Video AI, large-scale OCR, hosted LLM chat | Heavy compute or paid API | Best free hosted services, reviewed per page |
| Accounts, sync, databases, email | Need a backend | Free hosted options |
| Curated tool lists | Already exist | <https://github.com/atomicdjt/awesome-browser-based-tools> |

Each guide page lists: what the job is, when to use which tool, free limits, privacy notes,
and a link to any ORIZ in-browser alternative.

## 6. Open items before the template is built

1. Confirm the official shadcn Astro install page (<https://ui.shadcn.com/docs/installation/astro>). [GUESS]
2. Confirm Pagefind Hindi support (<https://pagefind.app/docs/multilingual/>). [GUESS]
3. Run a preview build of `@vite-pwa/astro` with Astro static output. UNTESTED.
4. Pick the ffmpeg.wasm core build (LGPL). [LIKELY]
5. Choose libraries for files (archives), ai and productivity, with license checks.
