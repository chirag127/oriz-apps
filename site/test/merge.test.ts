import assert from 'node:assert/strict';
import { test } from 'node:test';
import { merge, parseSnapshot } from '../src/lib/merge.ts';

test('missing remote pushes local', () => {
  const r = merge({ favs: { value: ['/a/'], at: 5 } }, null);
  assert.equal(r.push, true);
  assert.deepEqual(r.apply, []);
});
test('newer remote wins and is applied', () => {
  const r = merge({ favs: { value: ['/a/'], at: 5 } }, { v: 1, items: { favs: { value: ['/b/'], at: 9 } } });
  assert.deepEqual(r.apply, ['favs']);
  assert.equal(r.push, false);
  assert.deepEqual(r.next.favs?.value, ['/b/']);
});
test('newer local wins and is pushed', () => {
  const r = merge({ aiKeys: { value: { gemini: 'k' }, at: 9 } }, { v: 1, items: { aiKeys: { value: {}, at: 2 } } });
  assert.equal(r.push, true);
  assert.deepEqual(r.apply, []);
});
test('keys only on remote are applied', () => {
  const r = merge({}, { v: 1, items: { scenarios: { value: [], at: 3 } } });
  assert.deepEqual(r.apply, ['scenarios']);
});
test('parseSnapshot rejects unknown version and drops bad items', () => {
  assert.throws(() => parseSnapshot({ v: 2 }), /Unsupported/);
  assert.equal(parseSnapshot(null), null);
  assert.deepEqual(parseSnapshot({ v: 1, items: { favs: { nope: 1 }, recent: { value: [], at: 1 } } })?.items, {
    recent: { value: [], at: 1 },
  });
});
