import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
  JSON.parse(m[1]),
);
const byType = (t) => ld.filter((x) => x['@type'] === t);

test('one h1 and one section per app', () => {
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  for (const id of ['chat', 'screen-watch', 'moved']) assert.ok(html.includes(`id="${id}"`), id);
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
    assert.equal(q['@type'], 'Question');
    assert.ok(q.acceptedAnswer.text.length > 10);
    assert.ok(html.includes(q.name.split(': ')[1].replace(/&/g, '&amp;')), q.name);
  }
});

test('canonical, hub links and worker layout', () => {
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
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/index.html', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../dist-worker/_redirects', import.meta.url)));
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

test('kit footer: AGPL-3.0-or-later, Cookies link, no MIT', () => {
  for (const page of ['index.html', '404.html']) {
    const h = fs.readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
    const footer = h.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.ok(footer.includes('AGPL-3.0-or-later'), page);
    assert.ok(footer.includes('href="/legal/cookies/">Cookies<'), page);
    assert.ok(!/\bMIT\b/.test(h), `${page}: no MIT wording`);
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

test('screen watch child site is copied into the worker layout', () => {
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/screen-watch/index.html', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/screen-watch/data/stocks.json', import.meta.url)));
});
