// Pure merge of local and remote sync state. No browser APIs, so it is unit-testable in Node.
export const KEYS = ['settings', 'favs', 'recent', 'scenarios', 'aiKeys', 'topics'] as const;
export type Key = (typeof KEYS)[number];
export type Item = { value: unknown; at: number };
export type Items = Partial<Record<Key, Item>>;
export type Snapshot = { v: 1; items: Items };

export type MergeResult = { next: Items; apply: Key[]; push: boolean };

const isItem = (x: unknown): x is Item =>
  typeof x === 'object' && x !== null && typeof (x as Item).at === 'number' && 'value' in x;

export function parseSnapshot(raw: unknown): Snapshot | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'object' || (raw as Snapshot).v !== 1) {
    throw new Error('Unsupported sync file version. Update the app before syncing.');
  }
  const items: Items = {};
  const src = (raw as Snapshot).items ?? {};
  for (const k of KEYS) if (isItem(src[k])) items[k] = src[k];
  return { v: 1, items };
}

// Last writer wins per key. `apply` lists keys whose remote value must be written locally.
// `push` is true when the remote file is missing or older than local for at least one key.
export function merge(local: Items, remote: Snapshot | null): MergeResult {
  const next: Items = {};
  const apply: Key[] = [];
  let push = remote === null;
  for (const k of KEYS) {
    const l = local[k];
    const r = remote?.items[k];
    if (r && (!l || r.at > l.at)) {
      next[k] = r;
      apply.push(k);
    } else if (l) {
      next[k] = l;
      if (!r || l.at > r.at) push = true;
    }
  }
  return { next, apply, push };
}
