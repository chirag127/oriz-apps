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
  for (const h of ['/tools/', '/money/markets/', '/money/cards/', '/learn/', '/apps/chat/', '/apps/screen-watch/'])
    assert.ok(html.includes(`href="${h}"`), h);
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/index.html', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../dist-worker/_redirects', import.meta.url)));
});

test('screen watch child site is copied into the worker layout', () => {
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/screen-watch/index.html', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../dist-worker/apps/screen-watch/data/stocks.json', import.meta.url)));
});
