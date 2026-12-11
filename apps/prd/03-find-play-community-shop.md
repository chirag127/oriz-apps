# PRD 03: find, play, community, shop

Status: draft. Date: 2026-12-11. Source plan: `../plan.md` sections 3.6 to 3.9, 7 and 8 (checked: these sections exist).

This file specs four of the 16 categories. Each category has 3 to 5 broad subcategories (here, 3 each). Small subcategories from the plan are folded into them.

## 0. Shared rules for all four

- Stack: Next.js 16 static export. Data is GitHub JSON, built at build time. Live data only through the Hono API on a Worker with Turso.
- Cost: ₹0. No card, no paid plan, no domain purchase.
- Repos: umbrella `oriz-<cat>`, subs `oriz-<cat>-<sub>`.
- Every site has the site pages in `00-overview.md` section 7.1.
- PWA: Serwist. Weekly Netlify backup of the static build.
- Link-out guide: a page of curated outbound links. Each link has a name, a one-line note, a "last checked" date and `rel="noopener"`. No copied content from the target site.
- Link checks: a weekly GitHub Action runs a link checker on all link-out pages. Broken links open a GitHub Issue.
- Ads: AdSense manual slots with reserved height. No ads next to buttons, on game screens, on grievance pages or on AI pages.

## 1. Merged subcategories

The master list is `00-overview.md` section 10. This table adds URLs and repos only.

| Category | Sub (merged) | Folds in from plan | URL | Repo | Status |
| --- | --- | --- | --- | --- | --- |
| find | search | search | `/find/search/` | `oriz-find-search` | build |
| find | directories | directories, news links | `/find/directories/` | `oriz-find-directories` | link-out guide |
| find | compare-local | compare, local | `/find/compare-local/` | `oriz-find-compare-local` | later |
| play | games | games, puzzles | `/play/games/` | `oriz-play-games` | exists (in `oriz-play`) |
| play | quizzes | quizzes | `/play/quizzes/` | `oriz-play-quizzes` | exists (in `oriz-play`) |
| play | media | video, audio | `/play/media/` | `oriz-play-media` | link-out guide |
| community | comments | comments | in posts | `oriz-community-comments` | build |
| community | forums | forums, q-and-a, events | `/community/forums/` | `oriz-community-forums` | link-out guide |
| community | feedback | feedback (grievance page is the site page `/about/grievance/`) | `/community/feedback/` | `oriz-community-feedback` | build |
| shop | buying-guides | buying-guides | `/shop/buying-guides/` | `oriz-shop-buying-guides` | build |
| shop | deals | deals | `/shop/deals/` | `oriz-shop-deals` | later |
| shop | stores | stores, marketplaces | `/shop/stores/` | `oriz-shop-stores` | link-out guide |

Skipped: open classifieds. Reason: abuse risk and IT Rules intermediary duties `[VERIFIED in plan]`.

Note: puzzles sit under `/play/games/puzzles/` after the merge. Old `/play/puzzles/` URLs get a redirect.

## 2. find

Goal: help people find things across oriz sites and useful Indian sites.

### 2.1 search

- One search box over all oriz sites. Tool: Pagefind `[VERIFIED in oriz-text]`.
- Each site builds its own Pagefind index. The find site merges indexes with Pagefind multisite.  `[LIKELY]` multisite works across subdomains if CORS headers allow it.
- Filters: category, type (tool, post, game, guide).
- No server. No query logging.
- Ad: one slot under results.

### 2.2 directories (includes the news link directory)

Link-out guides in JSON at `data/directories/*.json`.

| Directory | Examples of entries | Notes |
| --- | --- | --- |
| government | india.gov.in, DigiLocker, UMANG | Label: independent guide, not a government site |
| study | NPTEL, SWAYAM, DIKSHA | Link only, no copied course content |
| news | national papers, wire services, fact-check sites | Link to home pages only |
| jobs | National Career Service, state PSCs | Link only |
| tools elsewhere | free OSS tools | MIT or similar listed projects |

News link directory rules:

- Links to outlet home pages and RSS pages. No headlines scraped, no article text, no images.
- Group by language (English, Hindi, other Indian languages) and by type (paper, TV, wire, fact-check).
- No ranking of outlets by bias. Neutral alphabetical order.
- Each entry: name, language, type, URL, last checked date.

JSON shape:

```json
{ "name": "Example Outlet", "url": "https://example.com", "lang": "hi", "type": "paper", "note": "Daily paper", "checked": "2026-12-11" }
```

Fork option: `9d8dev/directory` `[LIKELY]`. Build our own if the license or stack does not fit.

### 2.3 compare-local (later)

- compare: static comparison tables (phone plans, broadband plans). Data in JSON with a source URL and date per row.
- local: one-city facility list (libraries, parks) from OpenStreetMap. Needs ODbL attribution `[VERIFIED OSM rule]`.
- Not in the first build.

### 2.4 find acceptance criteria

- [ ] Search returns results from at least 3 oriz sites.
- [ ] Search works offline for the current site after the first visit.
- [ ] Each directory page has at least 15 entries with a checked date.
- [ ] News directory has no scraped text or images.
- [ ] Weekly link check runs and opens an Issue on a broken link.
- [ ] Lighthouse accessibility score 95 or more on `/find/` pages.
- [ ] Compare (when built): every row has a source URL and a checked date; rows older than 90 days show a warning; no affiliate link without a label.

## 3. play

Goal: free, light games and curated media links. Ads only on list pages, never next to Play buttons or on game screens `[VERIFIED AdSense rule]`.

### 3.1 games (includes puzzles)

| Game | Type | Source | License |
| --- | --- | --- | --- |
| 2048 | board | fork `2048` | MIT `[VERIFIED]` |
| connect-four | board | own code | own |
| sudoku | puzzle | own generator | own |
| daily-word | puzzle | own code, word list | word list needs license check `[GUESS]` |
| riddles | puzzle | own JSON | own text |

- Avoid Hextris (GPL-3.0) `[VERIFIED]`.
- Games run fully client side. Scores stay in local storage. Signed-in users can sync scores through the Hono API and Turso.
- Keyboard and touch controls. Pause on tab hide.

### 3.2 quizzes

- Trivia and twenty-questions. Fork option `barabara` (MIT) `[VERIFIED]`.
- Questions in GitHub JSON with a source per question.
- No prizes, no paid entry (avoids gaming law issues) `[LIKELY]`.

### 3.3 media (link-out guide)

- video: curated YouTube channel and playlist links by topic (how-to, science, language).
- Link out by default. Optional embed uses `youtube-nocookie.com` and loads only after a click (facade).
- audio: open-license music and podcast links. Podcast Index API later `[VERIFIED in research]`.
- Each entry: title, channel, language, topic, URL, checked date.
- No downloads, no rehosting.

### 3.4 play acceptance criteria

- [ ] Every game page passes `pnpm check:budget` (220 KB gzip per page, PRD 05 section 13).
- [ ] Every quiz question JSON has a `source` field; the schema test fails without it.
- [ ] No ad within the game screen or beside Play buttons.
- [ ] Games work offline after the first visit (Serwist cache).
- [ ] Every fork has its LICENSE file kept and credited on the about page.
- [ ] Video pages load no YouTube script until the user clicks.
- [ ] Old `/play/puzzles/` URLs redirect.

## 4. community

Goal: let readers talk safely, with a clear grievance path.

### 4.1 comments

- Giscus on posts, backed by GitHub Discussions `[VERIFIED]`. One repo `oriz-community-comments`, one category per hub.
- Mapping: by pathname. Lazy load on scroll.
- Readers need a GitHub account to comment. Everyone can read.
- Moderation: maintainers can hide, lock or delete in GitHub. Blocked words list via GitHub moderation tools.
- Theme follows site light and dark mode.

### 4.2 forums (includes q-and-a and events)

- Link-out to GitHub Discussions categories: ideas, help, show-and-tell, announcements.
- q-and-a: answered threads get copied (with the author's consent by Discussions terms) into a static FAQ page later.
- events: an announcements category for online launches. No ticketing.

### 4.3 feedback and grievance

- Bug and idea forms open prefilled GitHub Issues. No server.
- Grievance page is the site page `/about/grievance/`, linked from every footer.
- Grievance officer contact: <grievance@oriz.in>. It needs free Cloudflare Email Routing on `oriz.in`; whether it is set up is not checked `[LIKELY]`.
- Timelines: acknowledge in 24 hours, resolve in 7 days `[LIKELY IT Rules 2021]`.
- Report button text on each comment block: "Report a comment: email grievance@oriz.in with the link."
- No ads on moderation or grievance pages.

### 4.4 community acceptance criteria

- [ ] Giscus loads on every post and maps to the right thread.
- [ ] Comments load only after scroll into view.
- [ ] Grievance page linked in every site footer, with email and timelines.
- [ ] A test grievance email gets an acknowledgment within 24 hours.
- [ ] Feedback forms open a prefilled Issue with page URL.
- [ ] Community guidelines page exists and is linked near the comment box.

## 5. shop

Goal: buying help only. No cart, no checkout, no payment gateway.

### 5.1 buying-guides

- Static comparison guides: phones, laptops, books, home items.
- Each guide: criteria, a table, pros and cons, price "as of" date, affiliate buttons.
- Fork option: `thefrontkit/nextjs-ecommerce-starter` (MIT) `[LIKELY]`, cart removed.

### 5.2 deals (later)

- Dated deal lists and sale calendars. Every item shows "checked on" date and expires off the page after its end date.

### 5.3 stores (includes marketplaces)

- Link-out guide to stores (Amazon.in, Flipkart) and resale or classifieds sites (OLX, Meesho).
- Plain links unless an affiliate link exists; affiliate links are labeled.

### 5.4 Affiliate programs

| Program | Use | Notes |
| --- | --- | --- |
| Cuelinks | many Indian stores | free sign-up `[VERIFIED in earn research]` |
| EarnKaro | many Indian stores, cards | free sign-up `[VERIFIED in earn research]` |
| Amazon.in | through Cuelinks or EarnKaro first | direct Associates needs sales to stay active `[LIKELY]` |

Disclosure rules:

- A short label next to every affiliate button: "Affiliate link". `[LIKELY ASCI]`
- A disclosure line at the top of each guide: "We may earn a commission. Prices do not change for you."
- A full `/about/disclosure/` page on every site.
- Links use `rel="sponsored noopener"`.
- No fake reviews, no invented ratings, no "best price" claims without a dated source.

### 5.5 shop acceptance criteria

- [ ] No cart, checkout or payment code in the build.
- [ ] Every affiliate link has a visible label and `rel="sponsored"`.
- [ ] Every guide shows a disclosure line and a price date.
- [ ] Disclosure page exists on every site.
- [ ] Weekly link check covers store links.

## 6. Open questions

1. Pagefind multisite across subdomains: test CORS early `[GUESS]`.
2. daily-word word list license.
3. Amazon direct Associates or only through aggregators.
4. Grievance officer name: the IT Rules may require a named officer `[LIKELY]`, but a real name conflicts with the no-personal-data rule. A. Role title and alias only, with a name on request (recommended). B. Publish a public handle.
