import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

// Hub-only acceptance: invoke the installed Astro CLI, not the packaging postbuild.
// Screen watch packaging remains mandatory in worker-layout.test.mjs.
const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
  JSON.parse(m[1]),
);
const byType = (t) => ld.filter((x) => x['@type'] === t);

test('one h1 and the existing detailed guide sections', () => {
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  for (const id of ['chat', 'screen-watch', 'moved', 'privacy']) assert.ok(html.includes(`id="${id}"`), id);
  assert.ok(!html.includes('id="documents"'));
});

test('SoftwareApplication JSON-LD for chat and screen watch', () => {
  const apps = byType('SoftwareApplication');
  assert.deepEqual(
    apps.map((a) => a.name),
    ['Oriz Chat', 'Screen watch'],
  );
  for (const a of apps) {
    assert.ok(a.operatingSystem && a.applicationCategory && a.url);
    assert.equal(a.offers.price, '0');
  }
});

test('FAQPage JSON-LD matches the visible questions', () => {
  const [faq] = byType('FAQPage');
  assert.ok(faq.mainEntity.length >= 8);
  for (const q of faq.mainEntity) {
    assert.match(q.name, /^(Oriz Chat|Screen watch): /, 'FAQs belong only to existing full guides');
    assert.equal(q['@type'], 'Question');
    assert.ok(q.acceptedAnswer.text.length > 10);
    assert.ok(html.includes(q.name.split(': ')[1].replace(/&/g, '&amp;')), q.name);
    const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    assert.ok(visible.includes(q.acceptedAnswer.text.replace(/&/g, '&amp;')), 'visible answer matches JSON-LD');
    if (q.name === 'Oriz Chat: Where are my chats stored?') {
      assert.match(q.acceptedAnswer.text, /selected conversation content is sent to the chosen AI provider/);
      assert.match(q.acceptedAnswer.text, /enable Google Drive backup/);
    }
    if (q.name === 'Oriz Chat: Can I use my own API key?') {
      assert.match(q.acceptedAnswer.text, /never backed up/);
      assert.match(q.acceptedAnswer.text, /sent to your selected API endpoint for authentication/);
    }
  }
});

test('canonical and hub links', () => {
  assert.ok(html.includes('rel="canonical" href="https://oriz.in/apps/"'));
  for (const h of [
    '/tools/',
    '/money/markets/',
    '/money/cards/',
    '/learn/',
    '/apps/chat/',
    '/apps/screen-watch/',
  ])
    assert.ok(html.includes(`href="${h}"`), h);
});

test('kit shell: ghost header, sidebar, link cards, right-column TOC', () => {
  const header = html.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? '';
  assert.ok(header, 'kit header');
  assert.ok(!header.includes('rounded-full'), 'no pill or round shapes in the header');
  assert.ok(!html.includes('sticky'), 'nothing sticky');
  assert.match(header, /data-oriz-logo class="[^"]*rounded-\[0\.5rem\]/, 'rounded-square logo');
  assert.equal((header.match(/data-oriz-palette-open/g) || []).length, 1, 'one search button');
  const sidebar = html.match(/<nav aria-label="Sidebar"[\s\S]*?<\/nav>/)?.[0] ?? '';
  for (const h of ['/apps/', '/apps/chat/', '/apps/screen-watch/'])
    assert.ok(sidebar.includes(`href="${h}"`), h);
  assert.match(sidebar, /aria-current="page"/, 'current page marked in sidebar');
  assert.ok(
    (html.match(/data-oriz-card-description/g) || []).length >= 4,
    'kit link cards with descriptions',
  );
  assert.equal((html.match(/aria-label="On this page"/g) || []).length, 1, 'one On this page list');
  assert.match(
    html,
    /<aside aria-label="Page tools"[^>]*>\s*<nav aria-label="On this page"/,
    'TOC in the right column',
  );
});

test('kit footer: MIT, Cookies link', () => {
  for (const page of ['index.html', '404.html']) {
    const h = fs.readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    const footer = h.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.ok(footer.includes('MIT'), page);
    assert.ok(footer.includes('href="/legal/cookies/">Cookies<'), page);
    assert.ok(footer.includes('href="/apps/THIRD_PARTY_NOTICES.txt">Software notices<'), page);
    assert.ok(!h.includes('Cookie policy'), page);
  }
});

test('site CSS has the kit shell classes (shell.css imported)', () => {
  const dir = new URL('../dist/_astro/', import.meta.url);
  const css = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(new URL(f, dir), 'utf8'))
    .join('\n');
  for (const cls of ['.rounded-\\[0\\.5rem\\]', '.h-9', '.lg\\:grid-cols-\\[minmax\\(0\\,1fr\\)_17rem\\]'])
    assert.ok(css.includes(cls), cls);
});

test('independent apps have direct directory, sidebar and footer links without fabricated guides', () => {
  const slugs = ['convert', 'color', 'diagram', 'qr', 'images', 'invoice', 'resume', 'hash', 'markdown', 'dev', 'json', 'games', 'flashcards'];
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
  const directory = main.match(/<nav\b[^>]*aria-labelledby="directory-h"[\s\S]*?<\/nav>/)?.[0] ?? '';
  const sidebar = html.match(/<nav aria-label="Sidebar"[\s\S]*?<\/nav>/)?.[0] ?? '';
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
  assert.ok(directory, 'labeled app directory navigation');
  for (const slug of ['chat', 'screen-watch', ...slugs]) {
    assert.match(directory, new RegExp(`<a[^>]+href="/apps/${slug}/"[^>]+class="group/card`), `${slug} directory card`);
    assert.ok(sidebar.includes(`href="/apps/${slug}/"`), `${slug} sidebar destination`);
    assert.ok(footer.includes(`href="/apps/${slug}/"`), `${slug} footer destination`);
  }
  for (const slug of slugs) {
    assert.doesNotMatch(main, new RegExp(`<section[^>]*id="${slug}"`), `${slug} has no fabricated guide`);
  }
  assert.match(main, /send selected input to external services/);
  assert.doesNotMatch(html, /static\.cloudflareinsights\.com\/beacon/);
});

test('the source and catalog list independent apps as planned without claiming reachability', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('../../oriz.json', import.meta.url), 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(new URL('../../../../site/src/data/catalog.json', import.meta.url), 'utf8'));
  const apps = catalog.entries.find((entry) => entry.path === '/apps/');
  const slugs = ['convert', 'color', 'diagram', 'qr', 'images', 'invoice', 'resume', 'hash', 'markdown', 'dev', 'json', 'games', 'flashcards'];
  for (const slug of slugs) {
    const path = `/apps/${slug}/`;
    for (const [owner, items] of [['manifest', manifest.items], ['catalog', apps.items]]) {
      const matches = items.filter((item) => item.path === path);
      assert.equal(matches.length, 1, `${owner}: ${path} appears once`);
      assert.equal(matches[0].status, 'planned', `${owner}: ${path} awaits release`);
      assert.notEqual(matches[0].reachable, true, `${owner}: ${path} has not been probed`);
    }
  }
  const screenWatch = apps.items.find((item) => item.path === '/apps/screen-watch/');
  assert.equal(screenWatch.status, manifest.items.find((item) => item.path === screenWatch.path).status);
  assert.equal(screenWatch.reachable, null, 'Screen watch has no new probe result');
  const liveCount = (entry) => entry.items.filter((item) => item.status === 'live' && item.reachable !== false).length;
  assert.equal(apps.liveCount, liveCount(apps));
  assert.equal(catalog.items, catalog.entries.reduce((total, entry) => total + liveCount(entry), 0));
});
