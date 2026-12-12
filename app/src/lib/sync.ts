import { AuthExpired, readFile, writeFile } from './drive';
import { merge, parseSnapshot, type Snapshot } from './merge';
import { localItems, write } from './store';

export type SyncResult = { pulled: number; pushed: boolean; at: number };

export async function syncNow(token: string): Promise<SyncResult> {
  const { id, data } = await readFile(token);
  const remote = parseSnapshot(data);
  const { next, apply, push } = merge(localItems(), remote);
  for (const k of apply) {
    const it = next[k];
    if (it) write(k, it.value, { at: it.at, remote: true });
  }
  if (push) {
    const snap: Snapshot = { v: 1, items: next };
    await writeFile(token, id, snap);
  }
  return { pulled: apply.length, pushed: push, at: Date.now() };
}

export { AuthExpired };
