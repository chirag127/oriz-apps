# PRD 05: Platform

Draft for owner review. Written 2026-12-11. Public repo: no private data, no secrets.
Tags: `[VERIFIED]` checked in repo files or an official page. `[LIKELY]` one source or a search summary. `[GUESS]` planner judgment.
Source plan: `../plan.md`. Nothing here is built unless marked `exists`.

## 1. Scope

This file covers what every oriz.in site shares: the kit, layout, sign-in, sync, AI widget, consent, analytics, errors, adapters, the API, the database, PWA, budgets, accessibility, security, deploy, repo layout, free limits and a later move to a VPS.

Rules that apply to everything below:

- ₹0 only. No card, no paid plan, no trial, no domain purchase.
- Every outside service sits behind an adapter. Apps import ports, never SDKs.
- Next.js 16 static export (`output: 'export'`, `trailingSlash: true`) is the default `[VERIFIED in repos]`.
- Public data is JSON in GitHub repos, read at build time.
- Live or private data goes through one Hono API on a Worker with Turso.

## 2. Shared kit packages

The kit lives in `oriz-root/kit` (repo `oriz-kit`). Packages are published under `@chirag127/*`.

### 2.1 Packages today `[VERIFIED in kit/packages]`

| Package | Folder | Main files | Job |
| --- | --- | --- | --- |
| `@chirag127/layout` | `layout` | `components/`, `nav.ts`, `search/`, `theme.css`, `ui/` | Shell, header, sidebar, footer, search, theme |
| `@chirag127/auth` | `auth` | `config.ts`, `react/`, `worker/` | Firebase sign-in, token check in Workers |
| `@chirag127/sync` | `sync` | `core.ts`, `firestore.ts`, `drive.ts` | Sync of saved items and settings |
| `@chirag127/oz-ai` | `ai` | `providers.ts`, `chrome.ts`, `ondevice.ts`, `openrouter.ts`, `sse.ts` | AI widget and provider chain |
| `@chirag127/ai-settings` | `ai-settings` | `settings-panel.tsx`, `consent-dialog.tsx` | AI settings and AI consent UI |
| `@chirag127/consent` | `consent` | `banner.ts`, `gate.ts`, `store.ts` | Cookie and tracking consent |
| `@chirag127/ads` | `ads` | `loader.ts`, `flags.ts`, `schedule.ts` | AdSense loading behind consent |
| `@chirag127/errors` | `errors` | `dsn.ts`, `reporter.ts` | Error reporting (Sentry adapter) |
| `@chirag127/seo` | `seo` | `metadata.ts`, `sitemap.ts`, `json-ld.ts`, `llms.ts` | Meta, sitemap, JSON-LD, `llms.txt` |
| `@chirag127/telegram` | `telegram` | `telegram.ts`, `crypto.ts` | Telegram bot alerts (owner only) |

Firebase SDK version in `auth` and `sync`: `13.5.0` `[VERIFIED package.json]`.

### 2.2 Packages to add `[GUESS]`

| Package | Job | Why |
| --- | --- | --- |
| `@chirag127/ports` | TypeScript interfaces only (section 9) | One place for every adapter contract |
| `@chirag127/analytics` | Analytics adapter (Cloudflare Web Analytics, GA4) | Swap without app edits |
| `@chirag127/api-client` | Typed client for `oriz-api` | One fetch layer, retries, auth header |
| `@chirag127/pwa` | Serwist config and shared service worker | Same cache rules on every site |
| `@chirag127/data` | Build-time JSON loaders with schema checks | Fail the build on bad data |

### 2.3 Kit rules

- One version line for all packages. Renovate keeps outside packages current (`renovate.json` exists `[VERIFIED]`).
- No package imports a vendor SDK outside its `adapters/` folder.
- Each package ships ESM, types and tests (Vitest).
- Breaking changes bump the major version and list the change in the package README.

## 3. Layout and navigation

### 3.1 Page shell

| Region | Phone (under 768 px) | Desktop (768 px and up) |
| --- | --- | --- |
| Header | Logo, search icon, menu button, sign-in avatar | Logo, search box, category links, avatar |
| Sidebar | Drawer from the left, opened by the menu button | Fixed left column, 260 px `[GUESS]` |
| Main | Full width, 16 px gutter | Max 72 ch for text, wider for tools |
| AI widget | Floating button, bottom right, above ads | Same, or side panel on wide screens |
| Footer | Site pages links, category list, license | Same, in columns |

Phone first: most Indian visits are on phones `[GUESS]`, see `00-overview.md` section 4.

### 3.2 Three-level sidebar

The sidebar shows three levels at most:

1. Level 1: the 16 categories (read, learn, tools, apps, data, find, play, community, shop, money, health, civic, causes, travel, work, me).
2. Level 2: 3 to 5 broad subcategories of the current category (owner decision: merge small ones).
3. Level 3: items or tools inside the open subcategory.

Example for tools:

| Level 2 | Level 3 examples | URL |
| --- | --- | --- |
| calculators | percentage, unit converter | `/tools/calculators/<tool>/`, `/tools/converters/<tool>/` |
| files | PDF, images, invoice | `/tools/documents/pdf/<tool>/`, `/tools/images/<tool>/` |
| text-dev | word count, JSON format, regex | `/tools/text/<tool>/`, `/tools/dev-tools/<tool>/` |
| generators-seo | palette, QR, meta tags | `/tools/design/<tool>/`, `/tools/seo/<tool>/` |

Slugs come from `00-overview.md` section 10; URLs follow section 7.2 there.

Sidebar behavior:

- The current category opens by default. Other categories stay collapsed.
- Level 3 lists over 30 items show the first 30 and a "Show all" link `[GUESS]`.
- Open and closed state is kept in `localStorage`, wrapped in try/catch.
- The nav tree is one JSON file per category, built at build time: `nav.json` with `{ slug, title, href, children[] }`.
- Cross-site links are plain `<a>` tags, since each category is its own Worker. In-site links use Next `Link`.
- Every internal link ends with `/`.

### 3.3 Search

- Build-time index per site (Pagefind or the existing `layout/search` code `[GUESS]`).
- A global search on `/find/` reads all site indexes.
- Keyboard: `/` focuses search, `Esc` closes.

### 3.4 Theme

- Light, dark and system. Colors are CSS tokens in `theme.css`.
- Choice is stored in `localStorage`; with no value, follow `prefers-color-scheme`.
- No flash: a tiny inline script sets `data-theme` before paint.

## 4. Sign-in

### 4.1 Choice

Firebase Authentication on the Spark plan. No card for no-cost products `[LIKELY]`. Acceptance before phase 1: confirm on the official Firebase pricing page that Spark needs no card and record the email-link sending limit, with URL and date. Kept behind the `AuthPort` (section 9) so it can be swapped for Better Auth or a self-hosted option later.

### 4.2 Provider order

Shown in this order on the sign-in sheet:

| Order | Provider | Why | Note |
| --- | --- | --- | --- |
| 1 | Google | Most Indian phone users have a Google account | Popup on desktop, redirect on phones |
| 2 | GitHub | Developer audience for tools and apps | Needs a GitHub OAuth app (free) |
| 3 | Email link (passwordless) | Users without Google or GitHub | Spark email sending limits apply `[GUESS]` |
| 4 | Microsoft | Work and school accounts | Optional, add after the first three |
| 5 | Anonymous | Try sync before signing in | Upgrade by linking a real provider |

Phone (SMS) sign-in is out: SMS can bill `[LIKELY]`.

### 4.3 Flow

1. User taps the avatar or a "Save" button.
2. A sheet shows the providers in the order above.
3. Firebase returns an ID token. The kit stores the session in Firebase's own storage.
4. Calls to `oriz-api` send `Authorization: Bearer <idToken>`.
5. The Worker checks the token with Google's public keys (`auth/worker`), caches the keys, and reads `uid`.

### 4.4 One account across sites

- All sites are on `oriz.in` paths, so one Firebase project and one auth domain serve all of them `[GUESS]`.
- Authorized domains: `oriz.in`, the `workers.dev` preview host, the Netlify backup host, `localhost`.
- The signed-in dashboard is `/me/account/`.

### 4.5 Done when

Google sign-in and sync work on one live site and on `/me/account/` (plan roadmap step 1).

Sync done when:

- [ ] Signing in with local items asks to merge; after yes, local and server items are merged with last write wins (test).
- [ ] Deleting on device A removes the item on device B through a tombstone; tombstones older than 30 days are purged (test).

Consent done when:

- [ ] Consent Mode v2 defaults are `denied` before any choice, and update on yes (test of `dataLayer`).
- [ ] The footer "Privacy choices" link reopens the banner on every site (Playwright).

PWA done when:

- [ ] Each site passes the manifest and service worker check and loads `/offline/` in airplane mode.

API done when:

- [ ] Request 61 in a minute from one uid returns 429 (test).
- [ ] A request with `Origin` not in the allow list gets no CORS headers and fails in the browser (test).

Security headers done when:

- [ ] A CI check fetches one page per site and finds CSP, HSTS, nosniff, Referrer-Policy and Permissions-Policy.

Backup done when:

- [ ] A monthly restore test loads the latest encrypted dump into a fresh database and the row counts match.

## 5. Sync

- Goal: saved items, history and settings follow the user across sites and devices.
- Local first: every change is written to IndexedDB at once, then queued.
- Remote: the queue posts to `oriz-api` (`/v1/sync`) through the kit `SyncPort`, which writes to Turso through `DbPort`. `StoragePort` is for files only, not sync. Firestore and Google Drive adapters exist in `sync` today `[VERIFIED files]` and stay as options.
- Conflict rule: last write wins per item, by `updated_at` from the server clock `[GUESS]`.
- Signed out: data stays on the device only. On sign-in, the user is asked to merge local data.
- Delete: deleting an item writes a tombstone so other devices remove it too. Tombstones expire after 30 days `[GUESS]`.
- Size caps per user: 5,000 items, 64 KB per item `[GUESS]`.

Synced kinds:

| Kind | Example | Source sites |
| --- | --- | --- |
| `saved` | Bookmarked post or tool | all |
| `history` | Last 100 tools used | tools, apps |
| `settings` | Theme, AI provider, language | all |
| `progress` | Course and quiz progress | learn, play |
| `tool-state` | Last inputs of a calculator | tools, money, health |

## 6. AI widget (oz-ai)

Package `@chirag127/oz-ai` `[VERIFIED name]`.

### 6.1 Provider chain

Tried in this order, first available wins:

| Order | Provider | Cost | Notes |
| --- | --- | --- | --- |
| 1 | Chrome built-in AI (`chrome.ts`) | Free, on device | Only in supported Chrome builds |
| 2 | On-device model (`ondevice.ts`) | Free, on device | WebGPU, small model, opt-in download |
| 3 | OpenRouter free models (`openrouter.ts`) | Free tier, user key or site proxy | Rate limited `[LIKELY]` |
| 4 | Bring your own key | User pays their provider | Key stays in the browser |

If none work, the widget says so and hides itself. No silent fallback.

### 6.2 Rules

- AI consent dialog (`ai-settings/consent-dialog.tsx`) before the first cloud call.
- Page text is sent only when the user asks about the page.
- Streaming over SSE (`sse.ts`).
- No ads next to AI answers. No AI-written pages are published (AdSense rule in plan).
- A site proxy for OpenRouter, if added, lives in `oriz-api` at `/v1/ai/chat` with per-user rate limits.

## 7. Consent

Package `@chirag127/consent` `[VERIFIED]`.

| Purpose | Default | Gates |
| --- | --- | --- |
| Needed | Always on | Sign-in session, theme, sync queue |
| Analytics | Off until yes | GA4 (cookieless Cloudflare Web Analytics may run without it `[LIKELY]`) |
| Ads personalization | Off until yes | AdSense personalized ads; non-personalized ads otherwise |
| AI cloud | Off until yes | Sending text to a cloud model |
| Errors | On, no personal data | Sentry, with IP and PII scrubbed |

- Banner on first visit, at the bottom, does not block reading.
- Choice is stored on the device and, when signed in, synced as `settings`.
- Google Consent Mode v2 signals are set from the choice `[LIKELY]`.
- "Privacy choices" link in every footer reopens the banner.
- DPDP: clear notice, limited collection, delete-my-data at `/me/account/` `[LIKELY, rules dates not confirmed]`.

## 8. Analytics and errors

### 8.1 Analytics

| Tool | Use | Cost |
| --- | --- | --- |
| Cloudflare Web Analytics | Page views, no cookies | Free `[LIKELY]` |
| Google Analytics 4 | Events, funnels, after consent | Free `[LIKELY]` |
| Search Console, Bing Webmaster | Search data | Free `[VERIFIED in plan]` |

Event names (snake case): `tool_used`, `post_read`, `sign_in`, `sync_saved`, `ai_asked`, `install_pwa`, `affiliate_click`, `donate_click`.

### 8.2 Sentry

- Package `@chirag127/errors` with a DSN loader (`dsn.ts`) `[VERIFIED files]`.
- Sentry Developer plan: free, one user `[LIKELY]`. About 5,000 errors per month `[GUESS, check pricing page]`.
- Sample rate 1.0 for errors, 0 for traces and replays (keeps under quota).
- Before-send hook strips emails, tokens and query strings.
- Over quota: events drop, no bill. Owner gets a Telegram alert from `@chirag127/telegram`.

## 9. Adapter interfaces

All live in `@chirag127/ports`. Apps import these types, never SDKs.

```ts
export interface User { uid: string; email?: string; name?: string; photoUrl?: string; provider: 'google' | 'github' | 'email' | 'microsoft' | 'anonymous'; }

export interface AuthPort {
  current(): User | null;
  onChange(cb: (u: User | null) => void): () => void;
  signIn(provider: User['provider'], opts?: { email?: string }): Promise<User>;
  signOut(): Promise<void>;
  idToken(forceRefresh?: boolean): Promise<string | null>;
}

export interface TokenVerifierPort { verify(token: string): Promise<{ uid: string; email?: string } | null>; }

export interface SyncItem { kind: 'saved' | 'history' | 'settings' | 'progress' | 'tool-state'; key: string; site: string; value: unknown; updatedAt: number; deleted?: boolean; }

export interface SyncPort {
  pull(since: number): Promise<SyncItem[]>;
  push(items: SyncItem[]): Promise<{ accepted: number; serverTime: number }>;
}

export interface DbPort {
  query<T>(sql: string, args?: unknown[]): Promise<T[]>;
  exec(sql: string, args?: unknown[]): Promise<{ rowsAffected: number }>;
  batch(stmts: { sql: string; args?: unknown[] }[]): Promise<void>;
}

export interface StoragePort {
  put(key: string, body: Blob | ArrayBuffer, type: string): Promise<{ url: string }>;
  get(key: string): Promise<Blob | null>;
  remove(key: string): Promise<void>;
}

export interface EmailPort { send(to: string, subject: string, text: string): Promise<void>; }

export interface AnalyticsPort { page(path: string): void; event(name: string, props?: Record<string, string | number>): void; }

export interface ErrorPort { capture(err: unknown, ctx?: Record<string, string>): void; }

export interface AiPort {
  available(): Promise<boolean>;
  chat(msgs: { role: 'user' | 'assistant' | 'system'; content: string }[], opts?: { signal?: AbortSignal }): AsyncIterable<string>;
}

export interface ConsentPort { get(p: 'analytics' | 'ads' | 'ai'): boolean; set(p: 'analytics' | 'ads' | 'ai', v: boolean): void; }

export interface PaymentsPort { createLink(opts: { amount: number; note: string }): Promise<{ url: string }>; }

// The only adapter now is a stub. No checkout under the ₹0 rules.
export const stubPayments: PaymentsPort = {
  createLink: async () => { throw new Error('payments disabled'); },
};
// Test: expect(stubPayments.createLink({ amount: 1, note: 't' })).rejects.toThrow('payments disabled')
```

Adapters today and later:

| Port | Now | Later option |
| --- | --- | --- |
| AuthPort | Firebase Auth | Better Auth on Node `[GUESS]` |
| DbPort | Turso (libSQL client) | Self-hosted libSQL or SQLite on a VPS |
| SyncPort | `oriz-api` HTTP | Firestore, Google Drive (code exists) |
| StoragePort | none yet | Cloudflare R2 needs a card `[LIKELY]`, so GitHub or Drive first |
| EmailPort | none yet | Free SMTP relay `[GUESS]` |
| AnalyticsPort | Cloudflare, GA4 | Umami self-hosted |
| ErrorPort | Sentry | GlitchTip self-hosted |
| AiPort | Chrome AI, on-device, OpenRouter | Ollama on a VPS |

## 10. API (Hono on `oriz-api`)

One Worker, base `https://oriz.in/api/v1/` `[GUESS path]`. JSON only. Auth header `Bearer <Firebase idToken>`.

| Method | Path | Auth | Job |
| --- | --- | --- | --- |
| GET | `/v1/health` | none | Liveness, returns version |
| GET | `/v1/me` | yes | Profile row |
| PATCH | `/v1/me` | yes | Update name, settings |
| DELETE | `/v1/me` | yes | Delete account and all rows (DPDP) |
| GET | `/v1/me/export` | yes | All user data as JSON |
| GET | `/v1/sync?since=<ms>` | yes | Pull changed items |
| POST | `/v1/sync` | yes | Push up to 200 items |
| GET | `/v1/saved` | yes | List saved items |
| POST | `/v1/events/vote` | optional | Polls, likes (counted per uid or IP hash) |
| GET | `/v1/counts/:site/:slug` | none | View or like counts, cached 5 min |
| POST | `/v1/ai/chat` | yes | Optional OpenRouter proxy, SSE |
| POST | `/v1/report` | none | Content report, goes to grievance queue |

Rules:

- CORS: only `oriz.in`, preview and backup hosts.
- Rate limit: 60 requests per minute per uid, 20 per IP when signed out `[GUESS]`.
- Errors: `{ "error": { "code": "string", "message": "string" } }` with real HTTP codes.
- Validation with Zod on every body.
- Same Hono app, two entries: `src/worker.ts` (Workers) and `src/node.ts` (`@hono/node-server`) `[LIKELY, hono.dev]`.

## 11. Turso schema

One database `oriz-main` to start. Times are Unix ms.

```sql
CREATE TABLE users (
  uid TEXT PRIMARY KEY,
  email TEXT,
  name TEXT,
  provider TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE sync_items (
  uid TEXT NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  site TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT,              -- JSON, max 64 KB
  deleted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (uid, kind, site, key)
);
CREATE INDEX sync_items_since ON sync_items(uid, updated_at);
CREATE TABLE counts (
  site TEXT NOT NULL, slug TEXT NOT NULL, metric TEXT NOT NULL,
  value INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (site, slug, metric)
);
CREATE TABLE votes (
  site TEXT NOT NULL, slug TEXT NOT NULL, voter TEXT NOT NULL, -- uid or IP hash
  choice TEXT NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY (site, slug, voter)
);
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT NOT NULL, reason TEXT NOT NULL, contact TEXT,
  status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL
);
CREATE TABLE schema_version (version INTEGER NOT NULL);
```

- Migrations are numbered SQL files in `oriz-api/migrations/`, forward only.
- Daily backup: a GitHub Action dumps the database, encrypts it with `age` using a public key (private key held only by the owner), and commits it to a private backup repo. Artifacts on a public repo can be downloaded by anyone with read access `[LIKELY]`, so no plain dump is ever stored there. Restore test: see section 4.5 "Backup done when".

## 12. PWA

- Serwist 9.6.0, already in `oriz-text` `[VERIFIED]`. Shared config in `@chirag127/pwa`.
- Not proven for every Next.js 16 static build: test one build per new site `[VERIFIED gap in research]`.
- Manifest per site: name, short name, theme color, 192 and 512 px icons, maskable icon.
- Cache rules: HTML network first; JS, CSS, fonts cache first with hash names; JSON data stale while revalidate; API never cached.
- Offline page `/offline/` per site.
- Install prompt only after a second visit or a tool use. Event `install_pwa`.

## 13. Performance budgets

| Metric | Budget (phone, 4G) |
| --- | --- |
| LCP | under 2.5 s |
| INP | under 200 ms |
| CLS | under 0.1 (ad slots reserve height) |
| JS on first load | under 220 KB gzip per page, as `pnpm check:budget` already checks `[VERIFIED in oriz-root AGENTS.md]`. Content pages aim lower (150 KB) as a soft goal `[GUESS]` |
| CSS | under 50 KB gzip |
| Fonts | system font stack, or one self-hosted font, under 60 KB |
| Images | AVIF or WebP, lazy below the fold, width and height set |
| Lighthouse | 90 or more for performance, accessibility, best practices, SEO |

- CI runs Lighthouse CI on 3 pages per site; fail over budget.
- Ads, analytics and AI load after idle and after consent.

## 14. Accessibility

- Target WCAG 2.2 AA.
- Base font 16 px or more; text zoom to 200% with no horizontal scroll.
- Contrast 4.5:1 for text, 3:1 for icons and borders, in both themes.
- Every control works by keyboard, focus is visible, skip link to main.
- Sidebar drawer traps focus while open and closes on `Esc`.
- Touch targets 44 by 44 px or more.
- `prefers-reduced-motion` respected.
- Forms: labels, error text tied by `aria-describedby`.
- CI: axe check on the same 3 pages as Lighthouse.

## 15. Security

- Content Security Policy in `_headers`: self, Google sign-in, AdSense, analytics, Sentry hosts only.
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- API: verify every Firebase token; never trust `uid` from the body.
- Parameterized SQL only. Zod on input. Size limits on bodies (256 KB).
- Secrets in Worker secrets and GitHub Actions secrets only, never in repos.
- Firebase web config is public by design; protect with authorized domains and API key restrictions.
- Every public push runs a secret scan (betterleaks).
- Dependabot or Renovate alerts on; lockfiles committed.
- User HTML is never rendered raw. Comments go through Giscus.

## 16. Deploy

### 16.1 Cloudflare (primary)

- Each site: Worker with static assets, `assets.directory: out`, one `assets.base_path` per Worker `[VERIFIED in wrangler.jsonc]`.
- Routes on `oriz.in/<category>/*`. The home Worker serves `/` and site pages.
- Deploy from GitHub Actions on push to `main` with `wrangler deploy`.
- Preview: `workers.dev` URL per branch build.
- Redirects: Cloudflare Bulk Redirects, written straight to the final URL, no chains.

### 16.2 Netlify (backup)

- Weekly job builds every site and deploys to one Netlify site `[GUESS layout]`.
- About 300 credits per month, 15 per production deploy, hard stop `[LIKELY]`. Weekly keeps it near 4 to 5 deploys per site group.
- Switch-over: change DNS for `oriz.in` only if Cloudflare is down for a long time. API stays on Cloudflare; backup is static only.

## 17. Repo and Worker layout

| Item | Count | Note |
| --- | --- | --- |
| Top umbrella `oriz-root` | 1 | Home, site pages, `kit/`, `apps/`, `guides/` |
| Kit repo `oriz-kit` | 1 | 10 packages now, 15 planned |
| Level 1 category repos | 16 | `oriz-<cat>` |
| Level 2 repos | 54 (master table, `00-overview.md` section 10) | `plan.md` has 84 repos before the merge |
| Level 3 repos | later | Only at first page |
| API repo `oriz-api` | 1 | Hono, migrations |
| Workers today | 28 (27 deployed) | `[VERIFIED wrangler files]` |
| Workers planned | about 39 | Home 1 + category sites 13 + app sub-sites about 8 + hubs 16 + API 1 = 39. Under the cap of 50 with 11 spare |
| Worker cap | 50 owner, 100 Cloudflare | `[VERIFIED limit]` |

Why 13 category Workers for 16 categories: `causes` and `community` have no Worker at first (link-out JSON and Giscus are read by other builds), and `read` is served by the 16 hub Workers plus the home Worker for `/read/` itself `[GUESS]`. The other 13 (learn, tools, apps, data, find, play, shop, money, health, civic, travel, work, me) each have one.

Folder shape of a site repo:

```
oriz-<cat>/
  app/            Next.js routes
  content/        MDX or JSON
  data/           build-time JSON
  public/
  nav.json
  wrangler.jsonc
  netlify.toml
  <sub>/          submodule per level 2 repo
```

## 18. Free limits

| Service | Free limit | Tag | Watch |
| --- | --- | --- | --- |
| Workers requests | 100,000 per day, shared, reset 00:00 UTC | `[VERIFIED]` | Alert at 70% (70,000 a day) |
| Static asset requests | free, unlimited | `[VERIFIED]` | none |
| Workers per account | 100 | `[VERIFIED]` | owner cap 50 |
| Files per Worker version | 20,000 | `[VERIFIED in plan]` | split hub at 15,000 |
| File size | 25 MiB | `[VERIFIED]` | build check |
| Worker CPU | 10 ms per call | `[LIKELY]` | keep API light |
| Turso | 100 DBs, 5 GB, 500M reads, 10M writes per month | `[LIKELY]` | monthly check |
| Firebase Auth (Spark) | no card for no-cost products | `[LIKELY]` | no SMS |
| Netlify Free | 300 credits per month, hard stop | `[LIKELY]` | weekly only |
| Sentry Developer | about 5,000 errors per month | `[GUESS]` | sample errors only |
| Bulk Redirects | 15 rules, 5 lists, 10,000 URLs | `[LIKELY]` | one list per move |
| GitHub Actions | free for public repos | `[LIKELY]` | none |
| beehiiv | 2,500 subscribers | `[VERIFIED in plan]` | link-out |

At 70% of any limit: stop and tell the owner. Never upgrade. Before phase 1, every `[LIKELY]` or `[GUESS]` row here is checked on the official pricing page (same criterion as `00-overview.md` section 6).

## 19. Moving to a VPS later

1. Static: copy each `out/` folder to Nginx or Caddy paths `/<category>/`. No code change.
2. API: run `src/node.ts` with `@hono/node-server` under a process manager.
3. Database: self-host libSQL (`sqld`) or plain SQLite; dump from Turso and load `[LIKELY]`.
4. Auth: keep Firebase (works anywhere), or swap `AuthPort` to Better Auth.
5. Errors and analytics: swap to GlitchTip and Umami adapters.
6. Redirects: move Bulk Redirect rows into the web server config.
7. Only when free: a free VPS tier with no card. None is assumed today `[GUESS]`.

## 20. Open questions

1. API path: `oriz.in/api/` route (recommended) or `api.oriz.in`?
2. Sync store: Turso (recommended) or keep Firestore?
3. Add GitHub as sign-in provider 2? Yes (recommended).
4. Analytics: Cloudflare only, or Cloudflare plus GA4 after consent (recommended)?
