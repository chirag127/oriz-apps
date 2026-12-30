import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

// Small model for the ordered legacy rules, with one splat and :name placeholders.
const readRules = (relativePath) => fs
  .readFileSync(new URL(relativePath, import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [from, to, code] = l.split(/\s+/);
    return { from, to, code: Number(code) };
  });

const rules = readRules('../public/_redirects');
const rootRules = readRules('../../../../site/public/_redirects');

function resolve(path, redirects = rules) {
  for (const r of redirects) {
    const names = [];
    const re = new RegExp(
      `^${r.from
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/:([A-Za-z]\w*)/g, (_, n) => {
          names.push(n);
          return '([^/]+)';
        })
        .replace(/\*/g, () => {
          names.push('splat');
          return '(.*)';
        })}$`,
    );
    const m = re.exec(path);
    if (!m) continue;
    let to = r.to;
    names.forEach((n, i) => {
      to = to.replaceAll(`:${n}`, m[i + 1]);
    });
    return { to, code: r.code };
  }
  return null;
}

const cases = [
  ['/apps/documents/', '/tools/files/'],
  ['/apps/documents/pdf/merge/', '/tools/files/merge-pdf/'],
  ['/apps/documents/invoice/', '/tools/files/invoice/'],
  ['/apps/documents/resume/x/', '/tools/files/resume/'],
  ['/apps/images/qr/', '/tools/images/qr/'],
  ['/apps/images/alt-text/', '/tools/ai/alt-text/'],
  ['/apps/images/ai-generate/', '/tools/ai/image-generate/'],
  ['/apps/images/compress/', '/tools/images/compress/'],
  ['/apps/text/', '/tools/text/'],
  ['/apps/text/text-to-speech/', '/tools/audio/text-to-speech/'],
  ['/apps/text/ai-rewrite/', '/tools/ai/rewrite/'],
  ['/apps/text/case/', '/tools/text/case/'],
  ['/apps/dev-tools/', '/tools/dev/'],
  ['/apps/dev-tools/hash/', '/tools/security/hash/'],
  ['/apps/dev-tools/convert/', '/tools/convert/data/'],
  ['/apps/dev-tools/json/', '/tools/dev/json/'],
  ['/apps/design/', '/tools/design/'],
  ['/apps/design/favicon/', '/tools/images/favicon/'],
  ['/apps/design/color/', '/tools/design/color/'],
  ['/apps/markets/', '/money/markets/'],
  ['/apps/markets/screener/', '/money/markets/screener/'],
  ['/apps/cards/', '/money/cards/'],
  ['/apps/cards/compare/', '/money/cards/compare/'],
  ['/apps/learning/', '/learn/'],
  ['/apps/learning/maths/', '/learn/maths/'],
  ['/apps/money/', '/money/'],
  ['/apps/play/', '/play/'],
];

for (const [from, to] of cases) {
  test(`301 ${from} -> ${to}`, () => {
    const r = resolve(from);
    assert.ok(r, `no rule for ${from}`);
    assert.equal(r.code, 301);
    assert.equal(r.to, to);
  });
}

const independentSlugs = ['convert', 'color', 'diagram', 'qr', 'images', 'invoice', 'resume', 'hash', 'markdown', 'dev', 'json', 'games', 'flashcards'];
const legacyImages = [
  ['qr', '/tools/images/qr/'],
  ['alt-text', '/tools/ai/alt-text/'],
  ['ai-generate', '/tools/ai/image-generate/'],
  ['compress', '/tools/images/compress/'],
];

for (const [owner, redirects] of [['Apps', rules], ['root', rootRules]]) {
  test(`${owner}: independent app paths are never redirected`, () => {
    const paths = [
      '/apps', '/apps/', '/apps/chat/', '/apps/screen-watch/',
      ...independentSlugs.flatMap((slug) => [`/apps/${slug}`, `/apps/${slug}/`, `/apps/${slug}/assets/example.svg`]),
      ...legacyImages.map(([slug]) => `/apps/images/${slug}/assets/example.svg`),
      '/apps/images/resize/', '/apps/images/crop/', '/apps/images/convert/',
    ];
    for (const path of paths) assert.equal(resolve(path, redirects), null, path);
  });

  test(`${owner}: only exact legacy image pages redirect, with or without trailing slash`, () => {
    const expected = legacyImages.flatMap(([slug, to]) => [
      { from: `/apps/images/${slug}`, to, code: 301 },
      { from: `/apps/images/${slug}/`, to, code: 301 },
    ]);
    assert.deepEqual(redirects.filter((rule) => rule.from.startsWith('/apps/images')), expected);
    for (const { from, to, code } of expected) {
      assert.deepEqual(resolve(from, redirects), { to, code }, from);
    }
  });
}

test('rule count is within Cloudflare limits', () => {
  assert.ok(rules.length < 100);
  assert.ok(rules.every((r) => r.code === 301 && r.to.startsWith('/')));
});
