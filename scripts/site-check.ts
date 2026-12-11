// Daily site check for https://oriz.in.
//
// Fetches the main pages, every blog hub, every app path, the RSS feed and the
// sitemap. Records status, title and time for each. A failure is a non-200
// status, a missing title, or a time over 10 seconds.
//
// On failure it opens or updates one GitHub issue and sends a short Telegram
// message. When a later run passes, it closes that issue.
//
// Usage:
//   node scripts/site-check.ts                 check, then post alerts
//   node scripts/site-check.ts --dry-run       check, print alerts instead of posting
//   node scripts/site-check.ts --extra <path>  also check this path or URL (repeatable)
//   node scripts/site-check.ts --base <url>    check another base URL
//
// Environment (not needed with --dry-run):
//   GITHUB_TOKEN, GITHUB_REPOSITORY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
// Optional: SENTRY_AUTH_TOKEN (event:read) and SENTRY_DSN add a line with the
// count of new Sentry issues from the last 24 hours. It never fails the check.
// Secrets are only sent in request headers or bodies. They are never logged.

import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const BASE_URL = 'https://oriz.in';
export const MAX_MS = 10_000;
export const FETCH_TIMEOUT_MS = 30_000;
export const RETRY_DELAY_MS = 5_000;
export const CONCURRENCY = 4;
export const ISSUE_TITLE = 'oriz.in site check failing';
export const ISSUE_LABEL = 'site-check';
const USER_AGENT = 'oriz-site-check (+https://github.com/chirag127/oriz-apps)';
const TELEGRAM_MAX = 3500;

export const HUBS = [
  'invest',
  'tax',
  'banking',
  'careers',
  'business',
  'tech',
  'ai',
  'gov',
  'learn',
  'health',
  'family',
  'home',
  'food',
  'travel',
  'style',
  'leisure',
];

export const APPS = [
  'pdf',
  'invoice',
  'resume',
  'images',
  'text',
  'dev-tools',
  'money',
  'markets',
  'cards',
  'learning',
  'design',
  'play',
];

export type Kind = 'html' | 'rss' | 'sitemap';

export interface Target {
  path: string;
  kind: Kind;
}

export interface Result {
  path: string;
  url: string;
  status: number;
  title: string;
  ms: number;
  ok: boolean;
  reason: string;
  attempts: number;
}

export interface Deps {
  fetch: typeof fetch;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
}

export type Env = Record<string, string | undefined>;

export function buildTargets(extra: string[] = []): Target[] {
  const targets: Target[] = [
    { path: '/', kind: 'html' },
    { path: '/settings/', kind: 'html' },
    { path: '/blog/', kind: 'html' },
    { path: '/blog/rss.xml', kind: 'rss' },
    ...HUBS.map((hub): Target => ({ path: `/blog/${hub}/`, kind: 'html' })),
    ...APPS.map((app): Target => ({ path: `/${app}/`, kind: 'html' })),
    { path: '/sitemap.xml', kind: 'sitemap' },
  ];
  for (const path of extra) targets.push({ path, kind: 'html' });
  return targets;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function cleanTitle(raw: string): string {
  const noCdata = raw.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1');
  return decodeEntities(noCdata).replace(/\s+/g, ' ').trim();
}

// Returns the page title, the RSS channel title, or a short sitemap label.
// An empty string means the title is missing.
export function extractTitle(body: string, kind: Kind): string {
  if (kind === 'sitemap') {
    const root = /<(sitemapindex|urlset)[\s>]/.exec(body);
    if (!root) return '';
    const entries = (body.match(/<loc>/g) ?? []).length;
    return entries > 0 ? `${root[1]} (${entries} entries)` : '';
  }
  if (kind === 'rss') {
    const channel = /<channel[\s>][\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/i.exec(body);
    return channel ? cleanTitle(channel[1]) : '';
  }
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(body);
  return match ? cleanTitle(match[1]) : '';
}

export async function checkOne(target: Target, base: string, deps: Deps): Promise<Result> {
  const url = new URL(target.path, base).toString();
  const start = deps.now();
  let status = 0;
  let title = '';
  let error = '';
  try {
    const res = await deps.fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': USER_AGENT, accept: '*/*' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    status = res.status;
    const body = await res.text();
    title = extractTitle(body, target.kind);
  } catch (err) {
    error = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  }
  const ms = Math.round(deps.now() - start);
  const reasons: string[] = [];
  if (error) reasons.push(`fetch error (${error})`);
  else if (status !== 200) reasons.push(`HTTP ${status}`);
  if (!error && !title) reasons.push('missing title');
  if (ms > MAX_MS) reasons.push(`slow (${ms} ms)`);
  return {
    path: target.path,
    url,
    status,
    title,
    ms,
    ok: reasons.length === 0,
    reason: reasons.join('; '),
    attempts: 1,
  };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      out[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return out;
}

// Checks every target. A failed target is retried once after a short wait so a
// single network blip does not raise an alert.
export async function runChecks(targets: Target[], base: string, deps: Deps): Promise<Result[]> {
  const first = await mapLimit(targets, CONCURRENCY, t => checkOne(t, base, deps));
  const failed = first.map((r, i) => (r.ok ? -1 : i)).filter(i => i >= 0);
  if (failed.length === 0) return first;
  await deps.sleep(RETRY_DELAY_MS);
  const retried = await mapLimit(failed, CONCURRENCY, i => checkOne(targets[i], base, deps));
  failed.forEach((index, j) => {
    first[index] = { ...retried[j], attempts: 2 };
  });
  return first;
}

function cell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\s+/g, ' ');
}

export function formatReport(results: Result[], runUrl: string, at: string): string {
  const failing = results.filter(r => !r.ok);
  const lines = [
    failing.length === 0
      ? `All ${results.length} checks passed.`
      : `${failing.length} of ${results.length} checks failing.`,
    '',
    `Checked: ${at}${runUrl ? ` ([run](${runUrl}))` : ''}`,
    '',
    '| Result | Path | Status | Time (ms) | Title or reason |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const r of results) {
    lines.push(
      `| ${r.ok ? 'pass' : 'FAIL'} | \`${cell(r.path)}\` | ${r.status || '-'} | ${r.ms} | ${cell(r.ok ? r.title : r.reason)} |`,
    );
  }
  return lines.join('\n');
}

export function formatTelegram(results: Result[], runUrl: string): string {
  const failing = results.filter(r => !r.ok);
  const lines = [`oriz.in site check: ${failing.length} of ${results.length} failing`];
  for (const r of failing) lines.push(`${r.path}: ${r.reason}`);
  if (runUrl) lines.push(`Run: ${runUrl}`);
  const text = lines.join('\n');
  return text.length > TELEGRAM_MAX ? `${text.slice(0, TELEGRAM_MAX)}\n...` : text;
}

interface GitHubContext {
  token: string;
  repo: string;
  deps: Deps;
}

async function githubCall(
  ctx: GitHubContext,
  method: string,
  path: string,
  body?: unknown,
  allow: number[] = [],
): Promise<unknown> {
  const res = await ctx.deps.fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      authorization: `Bearer ${ctx.token}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': USER_AGENT,
      'content-type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok && !allow.includes(res.status)) {
    throw new Error(`GitHub ${method} ${path} returned HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

interface Issue {
  number: number;
  title: string;
  pull_request?: unknown;
}

async function findOpenIssue(ctx: GitHubContext): Promise<Issue | undefined> {
  const issues = (await githubCall(
    ctx,
    'GET',
    `/repos/${ctx.repo}/issues?state=open&labels=${ISSUE_LABEL}&per_page=100`,
  )) as Issue[];
  return issues.find(i => i.title === ISSUE_TITLE && !i.pull_request);
}

export type IssueAction = 'created' | 'updated' | 'closed' | 'none';

// Opens or updates the one site-check issue on failure. Closes it on a pass.
export async function syncIssue(
  results: Result[],
  report: string,
  runUrl: string,
  ctx: GitHubContext,
): Promise<IssueAction> {
  const failing = results.some(r => !r.ok);
  const existing = await findOpenIssue(ctx);
  const runNote = runUrl ? ` in ${runUrl}` : '';
  if (failing) {
    if (existing) {
      await githubCall(ctx, 'PATCH', `/repos/${ctx.repo}/issues/${existing.number}`, { body: report });
      const paths = results
        .filter(r => !r.ok)
        .map(r => `\`${r.path}\` (${r.reason})`)
        .join(', ');
      await githubCall(ctx, 'POST', `/repos/${ctx.repo}/issues/${existing.number}/comments`, {
        body: `Still failing${runNote}: ${paths}`,
      });
      return 'updated';
    }
    await githubCall(
      ctx,
      'POST',
      `/repos/${ctx.repo}/labels`,
      {
        name: ISSUE_LABEL,
        color: 'd73a4a',
        description: 'Daily oriz.in site check',
      },
      [422],
    );
    await githubCall(ctx, 'POST', `/repos/${ctx.repo}/issues`, {
      title: ISSUE_TITLE,
      body: report,
      labels: [ISSUE_LABEL],
    });
    return 'created';
  }
  if (existing) {
    await githubCall(ctx, 'POST', `/repos/${ctx.repo}/issues/${existing.number}/comments`, {
      body: `All checks pass again${runNote}. Closing.\n\n${report}`,
    });
    await githubCall(ctx, 'PATCH', `/repos/${ctx.repo}/issues/${existing.number}`, {
      state: 'closed',
      state_reason: 'completed',
    });
    return 'closed';
  }
  return 'none';
}

export async function sendTelegram(text: string, botToken: string, chatId: string, deps: Deps): Promise<void> {
  const res = await deps.fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
  });
  if (!res.ok) {
    let description = '';
    try {
      const data = (await res.json()) as { description?: string };
      description = data.description ? `: ${data.description}` : '';
    } catch {
      // Body was not JSON. The status alone is enough.
    }
    throw new Error(`Telegram sendMessage returned HTTP ${res.status}${description}`);
  }
}

// Sentry new-issue count. Informational only: it goes into the report and never
// changes the exit code, so a Sentry outage cannot open the site-check issue.
export const SENTRY_LIMIT = 100;

export interface SentryTarget {
  apiBase: string;
  org: string;
  project: string;
}

// Reads the org id, project id and region from a sentry.io DSN:
// https://<key>@o<org>.ingest[.<region>].sentry.io/<project>. The org issues API
// accepts the numeric org id, and an EU DSN (ingest.de) uses https://de.sentry.io.
export function sentryTarget(dsn: string): SentryTarget | undefined {
  let url: URL;
  try {
    url = new URL(dsn.trim());
  } catch {
    return undefined;
  }
  const match = /^o(\d+)\.ingest(?:\.([a-z]+))?\.sentry\.io$/.exec(url.hostname);
  const project = url.pathname.replace(/^\/+|\/+$/g, '');
  if (url.protocol !== 'https:' || !match || !/^\d+$/.test(project)) return undefined;
  return { apiBase: match[2] ? `https://${match[2]}.sentry.io` : 'https://sentry.io', org: match[1], project };
}

// Counts unresolved issues first seen in the last 24 hours (at most SENTRY_LIMIT).
export async function countNewSentryIssues(target: SentryTarget, token: string, deps: Deps): Promise<number> {
  const params = new URLSearchParams({
    query: 'is:unresolved firstSeen:-24h',
    statsPeriod: '24h',
    project: target.project,
    limit: String(SENTRY_LIMIT),
  });
  const res = await deps.fetch(`${target.apiBase}/api/0/organizations/${target.org}/issues/?${params}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/json', 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Sentry issues API returned HTTP ${res.status}`);
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) throw new Error('Sentry issues API did not return a list');
  return data.length;
}

// Returns one report line, or '' when SENTRY_AUTH_TOKEN is not set.
export async function sentryLine(env: Env, deps: Deps): Promise<string> {
  const token = env.SENTRY_AUTH_TOKEN;
  if (!token) return '';
  const target = sentryTarget(env.SENTRY_DSN ?? '');
  if (!target) return 'Sentry: SENTRY_AUTH_TOKEN is set, but SENTRY_DSN is missing or not a sentry.io DSN.';
  try {
    const count = await countNewSentryIssues(target, token, deps);
    const shown = count >= SENTRY_LIMIT ? `${SENTRY_LIMIT}+` : String(count);
    return `Sentry: ${shown} new unresolved issue(s) first seen in the last 24 hours.`;
  } catch (err) {
    return `Sentry: could not read new issues (${err instanceof Error ? err.message : String(err)}).`;
  }
}

export interface Options {
  dryRun: boolean;
  base: string;
  extra: string[];
}

export function parseArgs(argv: string[]): Options {
  const opts: Options = { dryRun: false, base: BASE_URL, extra: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--base' || arg === '--extra') {
      const value = argv[++i];
      if (!value) throw new Error(`${arg} needs a value`);
      if (arg === '--base') opts.base = value;
      else opts.extra.push(value);
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

function required(env: Env, name: string): string {
  const value = env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

// Returns the exit code: 0 when every check passes, 1 when any check fails.
export async function main(argv: string[], env: Env, deps: Deps): Promise<number> {
  const opts = parseArgs(argv);
  const targets = buildTargets(opts.extra);
  const results = await runChecks(targets, opts.base, deps);
  const runUrl =
    env.GITHUB_RUN_ID && env.GITHUB_REPOSITORY
      ? `${env.GITHUB_SERVER_URL ?? 'https://github.com'}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
      : '';
  const report = formatReport(results, runUrl, new Date().toISOString());
  deps.log(report);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${report}\n`);
  const sentry = await sentryLine(env, deps);
  if (sentry) {
    deps.log(sentry);
    if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `\n${sentry}\n`);
  }

  const failing = results.some(r => !r.ok);
  const telegramText = formatTelegram(results, runUrl);

  if (opts.dryRun) {
    deps.log('');
    if (failing) {
      deps.log(`[dry-run] Would open or update GitHub issue "${ISSUE_TITLE}" (label ${ISSUE_LABEL}) with this body:`);
      deps.log(report);
      deps.log('');
      deps.log('[dry-run] Would send this Telegram message:');
      deps.log(telegramText);
    } else {
      deps.log(
        `[dry-run] All checks pass. Would close GitHub issue "${ISSUE_TITLE}" if one is open. No Telegram message.`,
      );
    }
    return failing ? 1 : 0;
  }

  const errors: string[] = [];
  try {
    const ctx = { token: required(env, 'GITHUB_TOKEN'), repo: required(env, 'GITHUB_REPOSITORY'), deps };
    const action = await syncIssue(results, report, runUrl, ctx);
    deps.log(`GitHub issue: ${action}`);
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  }
  if (failing) {
    try {
      await sendTelegram(telegramText, required(env, 'TELEGRAM_BOT_TOKEN'), required(env, 'TELEGRAM_CHAT_ID'), deps);
      deps.log('Telegram: sent');
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }
  if (errors.length > 0) throw new Error(`Alerting failed: ${errors.join(' | ')}`);
  return failing ? 1 : 0;
}

const defaultDeps: Deps = {
  fetch: (input, init) => fetch(input, init),
  now: () => performance.now(),
  sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
  log: line => console.log(line),
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2), process.env, defaultDeps).then(
    code => {
      process.exitCode = code;
    },
    (err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 2;
    },
  );
}
