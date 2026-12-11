# oriz.in PRD v2, 01: content categories

Draft for owner review. Written 2026-12-12. Replaces `01-read-learn-work.md` and the content parts of `04-money-health-civic-causes-travel-me.md`.
This file is in a public repo. It holds no private data, no secrets and no work names.

Tags: `[VERIFIED]` checked on an official page. `[LIKELY]` from a search summary or one source. `[GUESS]` planner judgment.

Master names come from `00-overview.md` (the master tree). If this file and 00 differ, 00 wins and this file is updated.
Research notes: `oriz-research/2026-12-12/` (website-types, seo-ai, monetization, frameworks).

## 1. Scope

This file specifies the content side of oriz.in: pages people read.

- The form hub `read` (blog, guides, reviews, newsletter).
- The topic hubs: `tech`, `learn`, `work`, `money`, `health`, `home`, `travel`, `civic`, `causes`.
- `me` is covered only for its content pages (profile, projects). Account pages live in the platform PRD.

Out of scope: tools, apps, data, find, play, community and shop forms (PRD 02 and 03), hosting and repos (PRD 05).

## 2. What changed from v1

| Change | Why | Tag |
| --- | --- | --- |
| Hubs split into two layers: topic hubs and form hubs | Every taxonomy sorts by topic or by form; v1 mixed both | `[VERIFIED by comparing sources]` |
| New topic hub `tech` (dev, AI, security, web, hardware) | Curlie, Similarweb, Apple and G2 all have a top tech group | `[LIKELY]` |
| New topic hub `home` (food, pets, garden, home care) | All big lists have Home and Garden, Food and Pets | `[LIKELY]` |
| Reference and science fold into `learn` | Curlie and Similarweb do the same | `[LIKELY]` |
| One main category plus up to 5 tags per page | Mirrors the Play Store rule | `[LIKELY]` |
| Content stack moves to Astro, one hub at a time | No JS by default, fewer files per page than Next.js | `[LIKELY, not measured]` |
| Form filters inside every topic | A visitor in `money` can filter to read, tools or data | `[GUESS]` |

No Adult, Gambling or Regional hubs. Regional content is a tag (state code), not a hub.

## 3. The two layers

- A topic says what a page is about. Every page has exactly one main topic.
- A form says what kind of thing a page is: an article (`read`), a tool, an app, a dataset.
- URL rule: the page lives under its form hub when it is a product (`/tools/...`), and under its topic when it is an article (`/money/tax/...`). The other axis is a tag and a filter, never a second URL. One page, one canonical URL.
- Articles in the blog keep their old `/read/blog/<hub>/<slug>/` URLs. They also get a topic tag, so topic pages list them. No URL is ever renamed after launch.

## 4. Topic tree for content

Each topic has 3 to 5 subcategories. Slugs are one lowercase word where clear, two hyphenated words only when one word is unclear (Google asks for readable words, not a word count `[VERIFIED]` <https://developers.google.com/search/docs/crawling-indexing/url-structure>).

| Topic | Sub | Holds | W3C manifest category |
| --- | --- | --- | --- |
| read | blog | The 16 blog hubs, 843 posts | `news` |
| read | guides | How-to, checklists, glossary, FAQ | `education` |
| read | reviews | Independent software and book reviews | `books` |
| read | newsletter | Sign-up and archive (link-out) | `news` |
| tech | dev | Programming, Git, CLIs, open source | `utilities` |
| tech | ai | AI explainers, prompt guides, model notes | `utilities` |
| tech | security | Privacy and account safety for normal users | `security` |
| tech | web | Web, hosting, domains, PWAs | `utilities` |
| tech | hardware | Phones, laptops, buying basics (no affiliate here; see shop) | `utilities` |
| learn | courses | Free course directory, Indian-language learning | `education` |
| learn | exams | Original prep, syllabus checklists | `education` |
| learn | study | Study methods, explainers | `education` |
| learn | science | Science and reference explainers | `education` |
| work | careers | Career, interview and resume guides | `business` |
| work | jobs | Links to official job portals only | `business` |
| work | business | Small business, freelancing, GST basics for sellers | `business` |
| money | tax | Income tax, GST, TDS explainers | `finance` |
| money | banking-cards | Savings, FD rates, cards, loans | `finance` |
| money | invest | Investing basics, education only | `finance` |
| money | insurance | Insurance basics | `finance` |
| health | fitness | Exercise basics | `fitness` |
| health | food | Nutrition basics | `health` |
| health | conditions | Sourced explainers with review dates | `medical` |
| health | services | Official helplines and hospital links | `medical` |
| home | cooking | Recipes and kitchen basics | `food` |
| home | pets | Pet care basics | `lifestyle` |
| home | garden | Balcony and home gardening | `lifestyle` |
| home | care | Cleaning, repairs, utilities | `lifestyle` |
| travel | holidays | Holidays and long weekends by state, festivals | `travel` |
| travel | destinations | Destination guides, packing lists | `travel` |
| travel | transport | Links to official rail, air and bus sites | `navigation` |
| civic | schemes | Scheme guides with official links | `government` |
| civic | documents | PAN, Aadhaar, passport checklists | `government` |
| civic | rights | RTI, consumer rights, grievance channels | `government` |
| civic | elections | Voter guides, official links | `government` |
| causes | give | Registered charity links, safe giving, 80G basics | `social` |
| causes | volunteer | Volunteering links | `social` |
| causes | support-oriz | Ways to support oriz (tips, sponsors) | `social` |
| me | profile | Public bio, skills, social links | `personalization` |
| me | projects | Every owner repo, from the catalog JSON | `personalization` |

W3C list: <https://w3c.github.io/manifest-app-info/> `[LIKELY that every value above is on that list; check before use]`.
`money/calculators` and `health/calculators` stay topic subcategories, as in 00 section 10. `/money/cards/` stays live. Where this file differs from 00 section 10, 00 wins; other splits here are proposals for owner review.

The full tree (with IAB 3.0, Play and Apple IDs) lives in one JSON file in the data repo: `taxonomy.json`. This table is a readable copy. CI fails if they differ.

## 5. Page types

| Type | Path | JSON-LD | Index rule |
| --- | --- | --- | --- |
| Topic home | `/<topic>/` | `CollectionPage`, `BreadcrumbList` | index |
| Sub home | `/<topic>/<sub>/` | `CollectionPage`, `BreadcrumbList` | index when it has 3 or more items |
| Article | `/<topic>/<sub>/<slug>/` or `/read/blog/<hub>/<slug>/` | `BlogPosting` or `Article` | index |
| Guide | `/read/guides/<slug>/` | `HowTo` is not used; `Article` | index |
| Tag page | `/tags/<tag>/` | `CollectionPage` | `noindex` until 5 or more items |
| Repo page (content repos) | `/<category>/<repo-slug>/` | `SoftwareSourceCode` or `Dataset` | `noindex` until it has unique text and one real asset |

Thin page gate: Google's scaled content abuse policy covers low-value pages "no matter how it's created" `[VERIFIED]` <https://developers.google.com/search/docs/essentials/spam-policies>. Auto-made pages stay `noindex` until they pass the gate.

## 6. Front matter contract

Every content file has this front matter. The schema lives in the `oriz-json-schema` package, so leaf repos validate without a parent.

```yaml
title: "Plain title"
summary: "One sentence, under 160 characters"
topic: money            # exactly one, from taxonomy.json
sub: tax                # one sub of that topic
form: read              # read | guide | review
tags: [gst, msme]       # 0 to 5, from the tag list
region: [IN]            # optional; state codes like IN-KA as tags
published: 2026-12-12
updated: 2026-12-12     # CI also reads git lastmod
reviewed: 2026-12-12    # required for money, health, civic
sources:                # required for money, health, civic
  - https://official.example
noindex: false
```

CI checks: one topic, sub belongs to topic, at most 5 tags, all tags known, `reviewed` and `sources` present where required.

## 7. Repo layout for content

Parents depend on children only. Leaves build and run alone.

| Level | Repo | Holds |
| --- | --- | --- |
| 0 | `oriz-root` | Aggregates all umbrellas, builds catalog, routes paths |
| 1 | `oriz-read`, `oriz-tech`, `oriz-learn`, `oriz-work`, `oriz-money`, `oriz-health`, `oriz-home`, `oriz-travel`, `oriz-civic`, `oriz-causes`, `oriz-me` | Topic umbrellas: submodules only, plus the hub home page |
| 2 | `oriz-<topic>-<sub>` (for example `oriz-money-tax`) | A leaf: Astro site, its Markdown, its `oriz.json` |

- Each leaf has `oriz.json` (slug, category, type `guide` or `site`, title, summary, links). The root reads it; the leaf never reads the root.
- Shared look comes from pinned npm packages `@oriz/ui` and `@oriz/tokens`, never from a parent folder.
- A leaf deploys its own Worker on the route `oriz.in/<topic>/<sub>/*`. A leaf may also run on its own domain with `rel=canonical` to oriz.in.
- Small subs may start as folders inside the umbrella and split out at 50 or more pages `[GUESS]`.
- The 16 blog hubs stay in one leaf, `oriz-read-blog`, with shared blog code. Split a hub out only when it nears the file budget.

File budget: 20,000 files per Worker version on the free plan, 100 Workers per account `[VERIFIED]` <https://developers.cloudflare.com/workers/platform/limits/>. Split a leaf before 18,000 files.

## 8. Framework

- Astro for every content leaf. Content collections with the front matter schema above.
- Search: Pagefind at build time, merged by `oriz-root`.
- No client JS on articles except search, comments (Giscus, lazy) and the theme toggle.
- Tool islands: a topic page may embed a Vite + React tool from PRD 02 as an island, pinned by version.
- Migration from Next.js: one hub at a time, same slugs, a CI check compares old and new URL sets. Estimate 1 to 2 weeks `[GUESS]`. First step: move one blog hub, count files and JS bytes, then decide.

## 9. Trust rules by topic

| Topic | Rule |
| --- | --- |
| money | Education only. No buy or sell calls, signals or return promises (SEBI). Every page has `reviewed` and official `sources`. Disclaimer block. |
| health | No diagnosis or treatment advice. Review date on every page. Emergency helpline box on condition pages. |
| civic | Official links only. No emblems, no official styling, no look-alike pages. "Not a government site" notice. |
| work | Job links go to official portals only. No job posting by users. |
| causes | Link only registered charities. No collection of donations for third parties. |
| tech | Security guides give safe steps only; no exploit code. |
| home, travel, learn, read | Normal editorial rules; sources for facts. |

CI lint: banned words list per topic (for example "guaranteed returns", "cure") fails the build.

## 10. Money on content pages

Owner pays ₹0. Users may pay. Detail is in the platform PRD.

- Ads: AdSense only on `read`, `learn`, `tech`, `home` and `travel` article pages, after the hubs have enough original content (AdSense asks for "high-quality, original" content `[VERIFIED]` <https://support.google.com/adsense/answer/9724>). No ads on thin, `noindex`, health condition or civic pages. Ad slots reserve height.
- Affiliate: only in `shop` buying guides, labeled, `rel="sponsored"`. Topic articles link to shop guides, not straight to stores.
- Tips: Ko-fi link on `causes/support-oriz` and in the footer (0% on one-off tips `[LIKELY]`).
- Paid content (later, optional): premium guides or courses in `learn`. Never in the static bundle. A Worker checks the Firebase token and a Turso entitlement row, written only by a signed Razorpay (India) or Paddle (abroad) webhook. Razorpay fees `[VERIFIED]` <https://razorpay.com/pricing/>, Paddle 5% + 50 cents `[VERIFIED]` <https://www.paddle.com/pricing>.
- Free core: every page that exists free today stays free.

## 11. SEO and AI reach

- One sitemap per topic and per form, joined in a sitemap index. Real git `lastmod`. No `priority` or `changefreq` `[VERIFIED]` <https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap>.
- IndexNow after each deploy, changed URLs only, up to 10,000 per POST `[VERIFIED]` <https://www.indexnow.org/documentation>.
- Breadcrumbs: Home > Topic > Sub > Page, in HTML and `BreadcrumbList`.
- Every page within 3 clicks of home `[GUESS house rule]`. CI fails on any orphan URL.
- `/llms.txt` per topic, built from the same data as the sitemap `[LIKELY low value, near-zero cost]`.
- robots.txt allows search bots and, by owner choice, training bots.

## 12. Migration map from v1

| v1 | v2 |
| --- | --- |
| `learn/practice` | moves to `play/quizzes` or stays as a tool in PRD 02 (owner choice; default `play`) |
| `learn/study` tools (timers, grades) | `tools`; `learn/study` keeps the articles |
| `money/invest-insure` | `money/invest` and `money/insurance` |
| `health/fitness-food` | `health/fitness` and `health/food` |
| `civic/rights-elections` | `civic/rights` and `civic/elections` |
| `civic/local` | tag `region`, links folded into `civic/schemes` |
| `travel/holidays-festivals` | `travel/holidays` |
| `read/guides` reference part | `learn/science` for science; rest stays in `read/guides` |
| new | `tech/*`, `home/*` |

Redirects use Cloudflare Bulk Redirects or the Worker. Every redirect is listed in `redirects.json` and tested in CI.

## 13. Acceptance criteria

| # | Done when | CI check |
| --- | --- | --- |
| C1 | `taxonomy.json` holds all topics above, 3 to 5 subs each | Schema test |
| C2 | Every content file passes the front matter contract | Content schema test |
| C3 | Every content leaf builds alone with `npm ci && npm run build` and no parent folder | Leaf CI in each repo |
| C4 | `oriz-root` builds the catalog with no live API calls | Root CI |
| C5 | No orphan URLs; breadcrumbs on every page | Link graph check |
| C6 | Money, health and civic pages have `reviewed` and `sources` | Lint |
| C7 | Old URLs return 301 to new ones | Redirect test |
| C8 | Thin pages are `noindex` | Index gate test |
| C9 | No private data in any leaf | Secret and PII scan |

## 14. Open questions for the owner

1. Keep `learn/practice` in `learn`, or move it to `play`? Default: `play`.
2. Allow training bots in robots.txt? Default: allow.
3. Paid content in `learn` in a later phase? Default: not before phase 3.

UNTESTED: W3C category values, Astro file counts and the AdSense help URL were not opened this round.
