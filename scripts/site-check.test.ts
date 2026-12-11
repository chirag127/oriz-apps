// Tests for scripts/site-check.ts. Every network call uses a mocked fetch.
// Run: node --test scripts/site-check.test.ts

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTargets,
  extractTitle,
  checkOne,
  runChecks,
  formatTelegram,
  formatReport,
  syncIssue,
  sendTelegram,
  parseArgs,
  main,
  sentryTarget,
  sentryLine,
  SENTRY_LIMIT,
  ISSUE_TITLE,
  ISSUE_LABEL,
  HUBS,
  APPS,
  type Deps,
  type Result,
} from './site-check.ts';

interface Call {
  url: string;
  method: string;
  body: unknown;
  headers: Record<string, string>;
}

interface Reply {
  status?: number;
  body?: string;
  delayMs?: number;
  throws?: Error;
}

// Builds deps with a fake clock. Each fetch call advances the clock by delayMs.
function makeDeps(handler: (url: string, method: string) => Reply) {
  let clock = 0;
  const calls: Call[] = [];
  const logs: string[] = [];
  const sleeps: number[] = [];
  const fakeFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body, headers: (init?.headers ?? {}) as Record<string, string> });
    const reply = handler(url, method);
    clock += reply.delayMs ?? 5;
    if (reply.throws) throw reply.throws;
    return new Response(reply.body ?? '', { status: reply.status ?? 200 });
  };
  const deps: Deps = {
    fetch: fakeFetch as typeof fetch,
    now: () => clock,
    sleep: async ms => {
      sleeps.push(ms);
    },
    log: line => {
      logs.push(line);
    },
  };
  return { deps, calls, logs, sleeps };
}

const page = (title: string) => `<!doctype html><html><head><title>${title}</title></head><body></body></html>`;
const rss =
  '<?xml version="1.0"?><rss><channel><title>Oriz Guides</title><item><title>Post</title></item></channel></rss>';
const sitemap = '<?xml version="1.0"?><sitemapindex><sitemap><loc>https://oriz.in/a.xml</loc></sitemap></sitemapindex>';

function siteHandler(overrides: Record<string, Reply> = {}) {
  return (url: string): Reply => {
    const path = new URL(url).pathname;
    if (overrides[path]) return overrides[path];
    if (path === '/blog/rss.xml') return { body: rss };
    if (path === '/sitemap.xml') return { body: sitemap };
    return { body: page(`Page ${path}`) };
  };
}

test('buildTargets covers main pages, 16 hubs, 12 apps, rss and sitemap', () => {
  const paths = buildTargets().map(t => t.path);
  assert.equal(HUBS.length, 16);
  assert.equal(APPS.length, 12);
  assert.equal(paths.length, 4 + 16 + 12 + 1);
  for (const p of [
    '/',
    '/settings/',
    '/blog/',
    '/blog/rss.xml',
    '/sitemap.xml',
    '/blog/leisure/',
    '/dev-tools/',
    '/play/',
  ]) {
    assert.ok(paths.includes(p), `missing ${p}`);
  }
  assert.equal(new Set(paths).size, paths.length);
  assert.deepEqual(buildTargets(['/nope/']).at(-1), { path: '/nope/', kind: 'html' });
});

test('extractTitle reads html, rss and sitemap titles', () => {
  assert.equal(extractTitle(page('Oriz &amp; Co &#8211; Tools'), 'html'), 'Oriz & Co – Tools');
  assert.equal(extractTitle('<html><head><title>\n  A\n  B </title></head>', 'html'), 'A B');
  assert.equal(extractTitle('<html><head></head></html>', 'html'), '');
  assert.equal(extractTitle('<title>   </title>', 'html'), '');
  assert.equal(extractTitle(rss, 'rss'), 'Oriz Guides');
  assert.equal(extractTitle('<rss><channel><title><![CDATA[Feed]]></title></channel></rss>', 'rss'), 'Feed');
  assert.equal(extractTitle('<rss></rss>', 'rss'), '');
  assert.equal(extractTitle(sitemap, 'sitemap'), 'sitemapindex (1 entries)');
  assert.equal(extractTitle('<urlset></urlset>', 'sitemap'), '');
  assert.equal(extractTitle('<html>not found</html>', 'sitemap'), '');
});

test('checkOne passes a 200 page with a title under 10 s', async () => {
  const { deps } = makeDeps(() => ({ body: page('Home'), delayMs: 120 }));
  const r = await checkOne({ path: '/', kind: 'html' }, 'https://oriz.in', deps);
  assert.deepEqual(
    { ok: r.ok, status: r.status, title: r.title, ms: r.ms, url: r.url },
    { ok: true, status: 200, title: 'Home', ms: 120, url: 'https://oriz.in/' },
  );
});

test('checkOne fails on non-200, missing title, slow response and fetch error', async () => {
  const cases: Array<[Reply, RegExp]> = [
    [{ status: 404, body: page('Not found') }, /HTTP 404/],
    [{ body: '<html></html>' }, /missing title/],
    [{ body: page('Slow'), delayMs: 10_001 }, /slow \(10001 ms\)/],
    [{ throws: new TypeError('fetch failed') }, /fetch error \(TypeError: fetch failed\)/],
  ];
  for (const [reply, reason] of cases) {
    const { deps } = makeDeps(() => reply);
    const r = await checkOne({ path: '/x/', kind: 'html' }, 'https://oriz.in', deps);
    assert.equal(r.ok, false);
    assert.match(r.reason, reason);
  }
  const { deps } = makeDeps(() => ({ body: page('Edge'), delayMs: 10_000 }));
  assert.equal((await checkOne({ path: '/', kind: 'html' }, 'https://oriz.in', deps)).ok, true);
});

test('runChecks retries a failure once and keeps a recovered pass', async () => {
  let hits = 0;
  const { deps, sleeps } = makeDeps(url => {
    if (url.endsWith('/flaky/')) {
      hits++;
      return hits === 1 ? { status: 503 } : { body: page('Back') };
    }
    return { body: page('Ok') };
  });
  const results = await runChecks(
    [
      { path: '/', kind: 'html' },
      { path: '/flaky/', kind: 'html' },
    ],
    'https://oriz.in',
    deps,
  );
  assert.equal(hits, 2);
  assert.deepEqual(sleeps, [5000]);
  assert.ok(results.every(r => r.ok));
  assert.equal(results[1].attempts, 2);
});

test('runChecks does not sleep when everything passes', async () => {
  const { deps, sleeps, calls } = makeDeps(siteHandler());
  const results = await runChecks(buildTargets(), 'https://oriz.in', deps);
  assert.ok(
    results.every(r => r.ok),
    JSON.stringify(results.filter(r => !r.ok)),
  );
  assert.equal(calls.length, 33);
  assert.deepEqual(sleeps, []);
});

const failing: Result = {
  path: '/pdf/',
  url: 'https://oriz.in/pdf/',
  status: 500,
  title: '',
  ms: 40,
  ok: false,
  reason: 'HTTP 500; missing title',
  attempts: 2,
};
const passing: Result = {
  path: '/',
  url: 'https://oriz.in/',
  status: 200,
  title: 'Home | Oriz',
  ms: 30,
  ok: true,
  reason: '',
  attempts: 1,
};

test('formatTelegram lists only failing paths', () => {
  const text = formatTelegram([passing, failing], 'https://github.com/o/r/actions/runs/1');
  assert.equal(
    text,
    'oriz.in site check: 1 of 2 failing\n/pdf/: HTTP 500; missing title\nRun: https://github.com/o/r/actions/runs/1',
  );
});

test('formatReport escapes pipes in titles', () => {
  const report = formatReport([passing, failing], '', '2026-12-11T00:00:00Z');
  assert.match(report, /1 of 2 checks failing/);
  assert.match(report, /Home \\\| Oriz/);
  assert.match(report, /\| FAIL \| `\/pdf\/` \| 500 \|/);
});

function githubHandler(openIssues: unknown[]) {
  return (url: string, method: string): Reply => {
    if (method === 'GET' && url.includes('/issues?')) return { body: JSON.stringify(openIssues) };
    if (method === 'POST' && url.endsWith('/labels')) return { status: 422, body: '{"message":"exists"}' };
    return { status: 201, body: '{}' };
  };
}

test('syncIssue creates one labelled issue when none is open', async () => {
  const { deps, calls } = makeDeps(githubHandler([]));
  const action = await syncIssue([failing], 'report', '', { token: 't', repo: 'o/r', deps });
  assert.equal(action, 'created');
  const create = calls.find(c => c.method === 'POST' && c.url === 'https://api.github.com/repos/o/r/issues');
  assert.deepEqual(create?.body, { title: ISSUE_TITLE, body: 'report', labels: [ISSUE_LABEL] });
  assert.equal(create?.headers.authorization, 'Bearer t');
});

test('syncIssue updates the open issue instead of making a second one', async () => {
  const { deps, calls } = makeDeps(
    githubHandler([
      { number: 9, title: 'other', pull_request: {} },
      { number: 7, title: ISSUE_TITLE },
    ]),
  );
  const action = await syncIssue([failing], 'report', '', { token: 't', repo: 'o/r', deps });
  assert.equal(action, 'updated');
  assert.ok(calls.some(c => c.method === 'PATCH' && c.url.endsWith('/issues/7')));
  assert.ok(calls.some(c => c.method === 'POST' && c.url.endsWith('/issues/7/comments')));
  assert.ok(!calls.some(c => c.method === 'POST' && c.url.endsWith('/repos/o/r/issues')));
});

test('syncIssue closes the open issue when all checks pass', async () => {
  const { deps, calls } = makeDeps(githubHandler([{ number: 7, title: ISSUE_TITLE }]));
  const action = await syncIssue([passing], 'report', '', { token: 't', repo: 'o/r', deps });
  assert.equal(action, 'closed');
  const close = calls.find(c => c.method === 'PATCH');
  assert.deepEqual(close?.body, { state: 'closed', state_reason: 'completed' });
});

test('syncIssue does nothing on a pass with no open issue', async () => {
  const { deps, calls } = makeDeps(githubHandler([]));
  assert.equal(await syncIssue([passing], 'r', '', { token: 't', repo: 'o/r', deps }), 'none');
  assert.equal(calls.length, 1);
});

test('sendTelegram posts chat id and text, and reports API errors', async () => {
  const ok = makeDeps(() => ({ body: '{"ok":true}' }));
  await sendTelegram('hello', 'BOT', '123', ok.deps);
  assert.equal(ok.calls[0].url, 'https://api.telegram.org/botBOT/sendMessage');
  assert.deepEqual(ok.calls[0].body, { chat_id: '123', text: 'hello', link_preview_options: { is_disabled: true } });

  const bad = makeDeps(() => ({ status: 400, body: '{"ok":false,"description":"Bad Request: chat not found"}' }));
  await assert.rejects(sendTelegram('x', 'BOT', '1', bad.deps), /HTTP 400: Bad Request: chat not found/);
});

test('parseArgs reads flags and rejects unknown ones', () => {
  assert.deepEqual(parseArgs(['--dry-run', '--extra', '/a/', '--extra', '/b/', '--base', 'https://x.test']), {
    dryRun: true,
    base: 'https://x.test',
    extra: ['/a/', '/b/'],
  });
  assert.throws(() => parseArgs(['--extra']), /needs a value/);
  assert.throws(() => parseArgs(['--nope']), /Unknown argument/);
});

test('main dry-run prints the issue and Telegram text and posts nothing', async () => {
  const { deps, calls, logs } = makeDeps(siteHandler({ '/missing/': { status: 404, body: 'gone' } }));
  const code = await main(['--dry-run', '--extra', '/missing/'], {}, deps);
  assert.equal(code, 1);
  assert.ok(calls.every(c => c.url.startsWith('https://oriz.in/')));
  const out = logs.join('\n');
  assert.match(out, /\[dry-run\] Would open or update GitHub issue/);
  assert.match(
    out,
    /\[dry-run\] Would send this Telegram message:\noriz\.in site check: 1 of 34 failing\n\/missing\/: HTTP 404; missing title/,
  );
});

test('main sends issue and Telegram on failure and never logs secrets', async () => {
  const handler = siteHandler({ '/pdf/': { status: 500 } });
  const gh = githubHandler([]);
  const { deps, calls, logs } = makeDeps((url, method) => {
    if (url.startsWith('https://api.github.com')) return gh(url, method);
    if (url.startsWith('https://api.telegram.org')) return { body: '{"ok":true}' };
    return handler(url);
  });
  const env = {
    GITHUB_TOKEN: 'ghs_secret',
    GITHUB_REPOSITORY: 'o/r',
    TELEGRAM_BOT_TOKEN: 'tg_secret',
    TELEGRAM_CHAT_ID: '42',
    GITHUB_RUN_ID: '5',
  };
  const code = await main([], env, deps);
  assert.equal(code, 1);
  const tg = calls.find(c => c.url.startsWith('https://api.telegram.org'));
  assert.match(String((tg?.body as { text: string }).text), /\/pdf\/: HTTP 500/);
  assert.ok(calls.some(c => c.method === 'POST' && c.url === 'https://api.github.com/repos/o/r/issues'));
  const out = logs.join('\n');
  assert.ok(!out.includes('ghs_secret') && !out.includes('tg_secret'));
});

test('main on a pass sends no Telegram message and returns 0', async () => {
  const gh = githubHandler([]);
  const { deps, calls } = makeDeps((url, method) =>
    url.startsWith('https://api.github.com') ? gh(url, method) : siteHandler()(url),
  );
  const code = await main([], { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'o/r' }, deps);
  assert.equal(code, 0);
  assert.ok(!calls.some(c => c.url.startsWith('https://api.telegram.org')));
});

test('main throws when alert secrets are missing on failure', async () => {
  const { deps } = makeDeps(siteHandler({ '/': { status: 500 } }));
  await assert.rejects(
    main([], {}, deps),
    /Missing environment variable GITHUB_TOKEN.*Missing environment variable TELEGRAM_BOT_TOKEN/,
  );
});

test('sentryTarget reads org, project and region from a DSN', () => {
  assert.deepEqual(sentryTarget('https://abc@o12.ingest.de.sentry.io/34'), {
    apiBase: 'https://de.sentry.io',
    org: '12',
    project: '34',
  });
  assert.deepEqual(sentryTarget('https://abc@o12.ingest.sentry.io/34'), {
    apiBase: 'https://sentry.io',
    org: '12',
    project: '34',
  });
  assert.equal(sentryTarget('https://abc@self-hosted.example/34'), undefined);
  assert.equal(sentryTarget('not a url'), undefined);
});

test('sentryLine is empty without a token and counts new issues with one', async () => {
  const empty = makeDeps(() => ({ body: '[]' }));
  assert.equal(await sentryLine({}, empty.deps), '');
  assert.equal(empty.calls.length, 0);

  const { deps, calls, logs } = makeDeps(() => ({ body: '[{"id":"1"},{"id":"2"}]' }));
  const line = await sentryLine({ SENTRY_AUTH_TOKEN: 'sntrys_secret', SENTRY_DSN: 'https://k@o7.ingest.de.sentry.io/9' }, deps);
  assert.equal(line, 'Sentry: 2 new unresolved issue(s) first seen in the last 24 hours.');
  const url = new URL(calls[0].url);
  assert.equal(url.origin + url.pathname, 'https://de.sentry.io/api/0/organizations/7/issues/');
  assert.equal(url.searchParams.get('project'), '9');
  assert.equal(url.searchParams.get('query'), 'is:unresolved firstSeen:-24h');
  assert.equal(calls[0].headers.authorization, 'Bearer sntrys_secret');
  assert.ok(!logs.join('\n').includes('sntrys_secret'));
});

test('sentryLine shows a capped count and reports API errors without throwing', async () => {
  const many = JSON.stringify(Array.from({ length: SENTRY_LIMIT }, (_, i) => ({ id: String(i) })));
  const env = { SENTRY_AUTH_TOKEN: 't', SENTRY_DSN: 'https://k@o7.ingest.sentry.io/9' };
  assert.match(await sentryLine(env, makeDeps(() => ({ body: many })).deps), /Sentry: 100\+ new/);
  assert.equal(
    await sentryLine(env, makeDeps(() => ({ status: 401, body: '{}' })).deps),
    'Sentry: could not read new issues (Sentry issues API returned HTTP 401).',
  );
  assert.match(await sentryLine({ SENTRY_AUTH_TOKEN: 't' }, makeDeps(() => ({})).deps), /SENTRY_DSN is missing/);
});

test('main adds the Sentry line but keeps exit 0 when Sentry fails', async () => {
  const gh = githubHandler([]);
  const { deps, logs } = makeDeps((url, method) => {
    if (url.startsWith('https://api.github.com')) return gh(url, method);
    if (url.startsWith('https://sentry.io')) return { status: 500 };
    return siteHandler()(url);
  });
  const env = {
    GITHUB_TOKEN: 't',
    GITHUB_REPOSITORY: 'o/r',
    SENTRY_AUTH_TOKEN: 's',
    SENTRY_DSN: 'https://k@o7.ingest.sentry.io/9',
  };
  assert.equal(await main([], env, deps), 0);
  assert.ok(logs.some(l => l.startsWith('Sentry: could not read new issues (Sentry issues API returned HTTP 500)')));
});
