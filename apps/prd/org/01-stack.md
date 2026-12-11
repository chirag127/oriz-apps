# 01. Stack: chosen tools per job

Status: draft for owner approval. Date: 2026-12-12.
Matches Round 7 of the org form (oriz-co org, 18 categories, 11 software hubs).
Source notes: research notes `stack-minimal-code.md`, `monetization.md`, `hosting-costs.md`
(2026-12-12, kept outside the repo).

Goal: write the minimum ORIZ code. Use libraries and forks directly. No custom styling.
Good user experience and full features matter most.

## 1. Rules

1. Build only two kinds of things: static builds, or small free-server builds (Hono on a
   Cloudflare Worker plus Turso). Anything else becomes a guide page (section 6).
2. Default look only: shadcn/ui default theme. No palettes, no custom CSS.
3. Fork or wrap before writing. A tool is one React island that wraps a library.
4. Leaves are independent repos. Parents depend on children through submodules.
5. Licenses: MIT and Apache-2.0 preferred. GPL-3.0 and AGPL-3.0 forks are allowed because
   ORIZ is public, but the fork keeps its license and a source link.
6. Money: ₹0. No card, ever, except own domain renewals, Google Play $25 once and
   Chrome Web Store $5 once.
7. Every fact carries a tag: [VERIFIED], [LIKELY] or [GUESS].

## 2. Chosen stack per job

| Job | Choice | Tag |
| --- | --- | --- |
| Site framework | Astro, static output by default. <https://docs.astro.build/en/concepts/islands/> | [VERIFIED] |
| Interactive tools | React islands inside Astro | [VERIFIED] |
| UI kit | shadcn/ui, default theme, Base UI base (default since July 2026). <https://ui.shadcn.com/docs/cli> | [VERIFIED] |
| Guides, hubs, blog | Starlight (MIT, Astro native) | [VERIFIED] license, [LIKELY] features |
| Search | Pagefind, static index after build | [LIKELY] |
| Command palette | shadcn `Command` on the Pagefind index | [LIKELY] |
| PWA | `@vite-pwa/astro` (vite-plugin-pwa) | [LIKELY] |
| App-like fork | Vite SPA, only when the fork is already Vite (Excalidraw, Omni-Tools) | [VERIFIED] |
| Small server | Hono on Cloudflare Workers | [LIKELY] |
| Live data | Turso (hosted SQLite), free plan | [LIKELY] |
| Static data | JSON in GitHub repos, daily GitHub Actions snapshot | [VERIFIED] owner choice |
| Comments | Giscus on guides, with grievance page | [VERIFIED] owner choice |
| i18n | Astro and Starlight i18n; English first, Hindi later | [LIKELY] |
| Tests | Vitest, Playwright smoke, `@axe-core/playwright` | [LIKELY] |
| CI | GitHub Actions reusable workflows in `oriz-co/.github` | [LIKELY] |
| Template | Copier templates in `oriz-co/kit` (`leaf`, `guide`, `blog`, `umbrella`) | [VERIFIED] Copier update works |
| Backup host | Netlify free plan | [LIKELY] |

Vercel is out: its Hobby plan bans commercial use. [LIKELY]

## 3. Hosting and Worker count

One Cloudflare Worker (static assets plus optional Hono routes) per category hub, per blog
hub and per tools subcategory. Leaves are served by their parent Worker, not their own.

| Group | Workers |
| --- | --- |
| Main site (`site`) | 1 |
| Category hubs | 18 |
| Tools subcategories | 11 |
| Blog hubs under `read-blog` (current 16) | 16 |
| Total planned | 46 of 100 |

The 11 software hubs run inside the `apps` Worker. Server builds run inside their category Worker.

Rule: total must stay under 100 Workers on the free plan. [VERIFIED] limit of 100 Workers per
account <https://developers.cloudflare.com/workers/platform/limits/>. If a new hub would cross 90,
merge blog hubs into one Worker first.

Free plan: 100,000 Worker requests a day per account. [VERIFIED] Static asset requests are
free and unlimited. [VERIFIED] Expected traffic is 3,000 to 10,000 monthly users, well inside.

## 4. Forks and libraries per tools subcategory

Tools live only under `tools`. License values: [VERIFIED] via `gh api` on 2026-12-11
unless tagged otherwise.

| Tools subcategory | Fork first | Libraries to wrap | License |
| --- | --- | --- | --- |
| calculators | Omni-Tools math tools | plain TS, decimal lib [GUESS] | MIT |
| converters | Omni-Tools | built-in unit and format converters | MIT |
| files | BentoPDF (PDF) | pdf.js for viewing | AGPL-3.0 / Apache-2.0 |
| media | Squoosh (images) | ffmpeg.wasm, LGPL core [LIKELY] | Apache-2.0 / MIT + LGPL |
| text | Omni-Tools, CyberChef | text recipes | MIT / Apache-2.0 |
| web-dev | Omni-Tools, CyberChef; IT-Tools as copyleft alt | JSON, encoders, formatters | MIT / Apache-2.0 / GPL-3.0 |
| design | Excalidraw, draw.io | their packages | MIT / Apache-2.0 |
| ai | none | in-browser models only [GUESS] | check per lib |
| generators | Omni-Tools | QR, password, UUID, lorem | MIT |
| productivity | none | small own islands, local storage | own, MIT |
| security | CyberChef | Web Crypto API | Apache-2.0 |

Unchecked leads: nifkit, open-free-tools, SopKit, said to be MIT. [GUESS] Read their
LICENSE files first.

## 5. Guide page template

Every topic we do not build gets one long, original Starlight guide page.

Sections, in this order:

1. Title and a one-line answer to the main question.
2. Short summary box: best pick, best free pick, best for beginners.
3. Comparison table: name, price, free limits, platforms, privacy, our verdict.
4. One short section per option: what it is, pros, cons, who should use it.
5. How to choose: 3 to 6 plain steps.
6. ORIZ alternative, if we have a tool, with a link.
7. FAQ: 5 to 10 real questions, marked up as FAQ data.
8. Sources and last-checked date.
9. Affiliate disclosure (top of page, short) and author line.

Rules: original words only, no copied reviews, no fake ratings, date every price.

## 6. Earning layout on a guide page

| Place | What goes there |
| --- | --- |
| Top, under the title | Affiliate disclosure line |
| After the summary box | One in-content ad unit |
| Inside the comparison table | Affiliate links on product names (`rel="sponsored nofollow"`) |
| Middle of the page | One in-content ad unit |
| After the FAQ | Donation box (Ko-fi, GitHub Sponsors) |
| Sidebar (desktop only) | One sticky ad unit |

Earning sources: AdSense, then fallback ad networks; Cuelinks, EarnKaro, Amazon Associates
India; software and hosting affiliates; broker referrals with a clear disclosure; donations.
Keep at most 3 ad units per page, and no ads on tool work areas. [GUESS, UX default]
Ads and affiliate scripts load only after the main content, so tools stay fast.

## 7. Ad approval checklist

Before applying to AdSense:

- [ ] Own domain `oriz.in`, with HTTPS.
- [ ] At least 20 to 30 long original guide pages live. [GUESS, common advice]
- [ ] About, Contact, Privacy Policy, Terms, Disclaimer, Affiliate Disclosure and Grievance
      pages (grievance@oriz.in).
- [ ] Clear navigation, sitemap.xml, robots.txt, no broken links.
- [ ] No empty or "coming soon" pages indexed (use `noindex` on stubs).
- [ ] No copied or thin AI text; each page has a real author line and date.
- [ ] Cookie and consent banner for EU users (Google certified CMP). [LIKELY] required
- [ ] Site indexed in Google Search Console.
- [ ] `ads.txt` at the root.
- [ ] Pages pass Lighthouse and phone layout checks.

Fallback order if AdSense says no or is slow: Ezoic, Media.net, Adsterra, PropellerAds.
[GUESS] Check each network's current rules and minimum traffic before signing up.
Payout notes: AdSense threshold $100. [VERIFIED] <https://support.google.com/adsense/answer/1709871>
Cuelinks Rs 500 and EarnKaro Rs 10 minimum payout. [GUESS]

## 8. Open items

1. Fix the final blog hub count in `taxonomy.yaml`.
2. Confirm the shadcn Astro install page. [GUESS]
3. Test `@vite-pwa/astro` in a preview build. UNTESTED.
4. Pick libraries for ai and productivity with license checks.
5. Confirm fallback ad networks accept new Indian sites at our traffic.
