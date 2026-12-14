import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

// Small model of Cloudflare _redirects matching: top to bottom, first match wins, one splat, :name placeholders.
const rules = fs
  .readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => {
    const [from, to, code] = l.split(/\s+/);
    return { from, to, code: Number(code) };
  });

function resolve(path) {
  for (const r of rules) {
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
  ['/apps/images/', '/tools/images/'],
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

test('live app paths are never redirected', () => {
  for (const p of ['/apps/', '/apps/chat/', '/apps/screen-watch/']) assert.equal(resolve(p), null, p);
});

test('rule count is within Cloudflare limits', () => {
  assert.ok(rules.length < 100);
  assert.ok(rules.every((r) => r.code === 301 && r.to.startsWith('/')));
});
