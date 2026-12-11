# PRD 04: money, health, civic, causes, travel, me

Status: draft. Source: `../plan.md` sections 3.10 to 3.16, 7 and 8 (checked: these sections exist). Master sub list: `00-overview.md` section 10.
Rules for every category here: ₹0 only, Next.js 16 static export, data as
GitHub JSON built at build time, Hono API on a Worker plus Turso only for
live or private data. Each site has the site pages in `00-overview.md` section 7.1.

Subcategories are merged to 3 to 5 broad groups per category, as the owner asked.

## 1. Shared rules for these six categories

| Rule | Applies to | Check |
| --- | --- | --- |
| Every fact cites an official source and a "checked on" date | all | build fails if `source` or `checkedOn` is missing in JSON |
| Unknown values are `null`, never guessed | all | schema test |
| YMYL notice at the top of the page | money, health, civic | visual test and string test |
| No ads next to buttons, inputs or results | all | layout review |
| Every affiliate link is labeled "Affiliate link" | money, travel | lint script on links with `rel="sponsored"` |
| No personal data on any page (no family, salary, phone, city) | me, all | grep check in CI |
| Calculators run in the browser; nothing is uploaded | money, health | no network call in tests |

## 2. money (`/money/`)

Personal finance education. Repo `oriz-money` (exists). Worker `oriz-money`.

### 2.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| calculators | SIP, FD, PPF, EMI, income tax, GST | `/tools/money/` | `oriz-money-calculators` (owner, `00-overview.md` 10.1) | exists |
| tax | income tax, GST, TDS explainers | `/money/tax/` | `oriz-money-tax` | build |
| banking-cards | FD and savings rates, loans, prepayment, cards compare | `/money/banking-cards/` (cards stay at `/money/cards/`) | `oriz-money-banking-cards` (was `oriz-cards`) | cards exists, rest later |
| invest-insure | investing basics, glossary, risk profile, term and health insurance basics | `/money/invest-insure/` | `oriz-money-invest-insure` | exists |

### 2.2 SEBI and ASCI guardrails

Facts from research: the SEBI circular of 29 January 2025 bars regulated entities
and their agents from any association with people who give unregistered advice or
make return claims. Pure investor education is exempt `[VERIFIED in research]`.
ASCI requires a clear disclosure on paid content `[LIKELY]`.

| Allowed | Not allowed |
| --- | --- |
| How SIP, FD, PPF, NPS work | "Buy", "sell", "hold" on any named stock or fund |
| Formulas and calculators with user inputs | Model portfolios or "top 5 funds to buy" lists |
| Glossary and risk explainers | Return promises or "guaranteed" wording |
| Links to SEBI, RBI, AMFI, income tax portal | Live market prices next to broker links |
| Labeled card affiliate links (EarnKaro, Cuelinks) | Broker referral links (ranked last; off for now) |
| Past data with source and date | Tips, signals, Telegram or WhatsApp groups |

Required page parts:

- Top notice: "Education only. Not investment, tax or legal advice. Oriz is not registered with SEBI."
- Calculator note: "Results are estimates. Rates and rules change. Check with the official source."
- Tax pages: assessment year, source link to the income tax portal or CBIC, "checked on" date.
- A banned-word lint in CI: `guaranteed return`, `sure shot`, `multibagger`, `buy now`, `target price`.

### 2.3 Acceptance criteria

- [ ] All money calculators load at `/tools/money/<tool>/`; old `/money/<tool>/` URLs redirect.
- [ ] Each page shows the education notice above the fold.
- [ ] Banned-word lint passes on all money and blog money hubs.
- [ ] No broker referral link anywhere.
- [ ] Every rate (FD, repo) has `source` and `checkedOn`; stale over 30 days shows a warning.
- [ ] Calculator outputs match 3 hand-checked cases per tool in unit tests.

## 3. health (`/health/`)

Health information, not advice. Repo `oriz-health` (build). Worker `oriz-health`.

### 3.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| calculators | BMI, BMR, TDEE, due date, water | `/tools/health/` | `oriz-health-calculators` | build |
| fitness-food | exercise, yoga, walking, nutrition, protein | `/health/fitness-food/` | `oriz-health-fitness-food` | later |
| conditions | sourced explainers (diabetes, BP) | `/health/conditions/` | `oriz-health-conditions` | later |
| services | helplines, official hospital and scheme links | `/health/services/` | `oriz-health-services` | link-out guide |

### 3.2 Disclaimer and content rules

Research found no fixed Indian legal wording for a medical disclaimer, and a
disclaimer does not make unsafe content safe `[VERIFIED in research]`. So content rules matter more.

- Top notice on every page: "General information, not diagnosis or treatment. Talk to a qualified doctor. In an emergency call 112."
- Sources: WHO, ICMR, MoHFW, NHS or peer-reviewed papers. At least 2 per explainer.
- Each explainer shows "Last reviewed" and "Next review" dates (12 months max).
- No dosages, no drug brand advice, no cure claims, no remedy for a named disease.
  The Drugs and Magic Remedies Act bans ads that claim cures for listed diseases `[LIKELY]`.
- AI-assisted text gets a disclosure line `[VERIFIED in research]`.
- Calculators show limits, for example "BMI does not measure body fat. Asian cut-offs differ." with the source.
- No health ads (supplements, weight loss pills) in the ad slot settings.
- No health data is saved, even when signed in, unless the user chooses to save it.

### 3.3 Acceptance criteria

- [ ] Notice renders on 100% of `/health/` and `/tools/health/` pages (test).
- [ ] JSON schema requires `sources` (2 or more), `reviewedOn`, `nextReview`.
- [ ] Build warns on pages past `nextReview`.
- [ ] Calculators pass hand-checked unit tests and make no network call.
- [ ] Ad category blocks for health products are set in AdSense.

## 4. civic (`/civic/`)

Independent guides to public services. Repo `oriz-civic` (build). Worker `oriz-civic`.

### 4.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| schemes | central and state scheme guides, pensions | `/civic/schemes/` | `oriz-civic-schemes` | build |
| documents | PAN, Aadhaar, passport, voter ID checklists | `/civic/documents/` | `oriz-civic-documents` | build |
| rights-elections | RTI, consumer complaints, grievance channels, voter guides | `/civic/rights-elections/` | `oriz-civic-rights-elections` | later |
| local | state and district portal links | `/civic/local/` | `oriz-civic-local` | link-out guide |

### 4.2 Must not look official

- Banner on every page: "Independent guide, not a government website. Apply only on the official site." `[VERIFIED in plan]`
- No State Emblem, Ashoka lion, national flag art, ministry logos or tricolor themes `[VERIFIED in plan]`.
- No `gov`, `nic` or ministry names in titles, domains or page names.
- No forms that collect Aadhaar, PAN or any ID number. No "apply here" buttons.
- Every "apply" link goes to the official domain (`*.gov.in`, `*.nic.in`) and opens it with a visible URL.
- Never charge or ask for fees. Never promise approval.
- Data from data.gov.in carries GODL attribution `[VERIFIED]`.

### 4.3 Acceptance criteria

- [ ] Banner test passes on 100% of civic pages.
- [ ] Link lint: every link labeled "official" points to `.gov.in` or `.nic.in`.
- [ ] No image asset in the repo matches a known emblem list (manual review per release).
- [ ] No `<form>` with ID fields in civic code (grep check).
- [ ] Each scheme JSON has `officialUrl`, `source`, `checkedOn`; stale over 90 days warns.

## 5. causes (`/causes/`)

Giving and volunteering. Repo `oriz-causes` (later). No Worker at first.

### 5.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| give | charity links, how to give safely, 80G basics | `/causes/give/` | `oriz-causes-give` | link-out guide |
| volunteer | NSS, online volunteering | `/causes/volunteer/` | `oriz-causes-volunteer` | later |
| support-oriz | UPI QR, GitHub Sponsors | `/causes/support-oriz/` | `oriz-causes-support-oriz` | build |

### 5.2 Rules

- Oriz never collects money for other groups. Only links to the charity's own site.
- List only charities with a public registration (for example 12A or 80G) and a source link `[LIKELY]`.
- Tell users to check 80G status on the income tax portal before giving `[LIKELY]`.
- Support-oriz page states clearly that gifts to oriz are not tax-deductible.
- GitHub Sponsors fee is 0% for personal accounts `[VERIFIED in plan]`.

### 5.3 Acceptance criteria

- [ ] Each charity entry has `registration`, `source`, `checkedOn`, and an `eightyGSource` link to its 80G status on the income tax portal; the schema test fails without it.
- [ ] Support page shows the "not tax-deductible" line.
- [ ] No payment form on any causes page except the oriz UPI QR image.
- [ ] The UPI QR decodes to a handle with no phone number (test: decode the QR and fail on 10 or more digits in a row).

## 6. travel (`/travel/`)

Trips and holidays. Static only, no live data. Repo `oriz-travel` (build). Worker `oriz-travel`.

### 6.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| holidays-festivals | holidays by state, long weekends, festival guides | `/travel/holidays-festivals/` | `oriz-travel-holidays-festivals` | build |
| destinations | destination guides, packing lists | `/travel/destinations/` | `oriz-travel-destinations` | later |
| transport | official rail, air, bus links | `/travel/transport/` | `oriz-travel-transport` | link-out guide |

### 6.2 Holidays data

| Field | Type | Note |
| --- | --- | --- |
| `date` | ISO date | one entry per date per scope |
| `name` | string | English name |
| `scope` | `central` or a state code (ISO 3166-2:IN) | |
| `type` | `gazetted`, `restricted`, `bank`, `state` | |
| `source` | URL | DoPT order or state gazette |
| `checkedOn` | ISO date | |
| `tentative` | boolean | true for lunar dates not yet notified |

- Seed: `india-holidays` npm (MIT) `[LIKELY]`, which covers central gazetted holidays only `[LIKELY]`.
- State and bank holidays: add by hand from state gazettes and RBI lists, each with a source.
- Do not copy `calendar-bharat` data; it is CC BY-SA `[VERIFIED in plan]`.
- Long weekends: computed at build time from holidays plus Saturday and Sunday.
- Export: `.ics` file per state, built at build time.
- Yearly CI job opens an issue in November to add next year.

### 6.3 Other rules

- No IRCTC scraping or booking `[VERIFIED terms]`. Links only.
- Hotel or travel affiliate links are labeled.
- Packing list from `virpo/all-packed` (MIT) `[LIKELY]`, saved in the browser only.

### 6.4 Acceptance criteria

- [ ] 2027 central holidays complete, each with `source`.
- [ ] At least 5 states have state holidays before launch.
- [ ] Long weekend list matches 3 hand-checked cases.
- [ ] `.ics` download imports into a calendar app (manual test).
- [ ] Tentative dates show a "date may change" label.

## 7. me (`/me/`)

Owner's public profile plus the signed-in area. Repo `oriz-me` (build). Worker `oriz-me`.

### 7.1 Merged subcategories

| Sub | Folds in | URL | Repo | Status |
| --- | --- | --- | --- | --- |
| profile | bio, skills, social links | `/me/profile/` | `oriz-me-profile` | build |
| projects | repos and packages | `/me/projects/` | `oriz-me-projects` | build |
| account | saved items, history, sync | `/me/account/` | `oriz-me-account` | build |

### 7.2 No private data

- Allowed: name as a public handle, short bio, skills, public repos, public social links.
- Not allowed: family, salary, phone, home city, address, employer, work names, date of birth.
- Projects list comes from the public GitHub API at build time; private repos are never listed.
- CI grep fails the build on phone number patterns, `@` emails other than public contact aliases, and a deny list kept in a CI secret. The deny list is never echoed: the job reads it from the secret, prints only pass or the matched file and line number, and never the matched term.
- Account pages are `noindex` and render only on the client after sign-in.
- Account data lives in Turso via the Hono API; user can export and delete it (DPDP request in 90 days `[VERIFIED in research]`).

### 7.3 Acceptance criteria

- [ ] Private-data grep passes on all `oriz-me` output.
- [ ] `/me/account/` is `noindex` and not in the sitemap.
- [ ] Google sign-in and sync work on `/me/account/` (plan step 1).
- [ ] Export and delete buttons work end to end.
- [ ] Projects page builds with only public repos.

## 8. Open questions

- Exact ASCI disclosure wording for affiliate cards `[GUESS]`; check the ASCI code before launch.
- Which 5 states go first for holidays `[GUESS]`: pick by traffic.
