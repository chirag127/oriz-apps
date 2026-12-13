import { useCallback, useEffect, useRef, useState } from 'react';
import * as auth from './auth';
import { EVT, type StoreEvent } from './store';
import { AuthExpired, syncNow } from './sync';

export type SyncState =
  | { state: 'idle' }
  | { state: 'syncing' }
  | { state: 'ok'; at: number }
  | { state: 'needs-drive' }
  | { state: 'error'; msg: string };

export function useSession() {
  const [user, setUser] = useState<auth.Who | null>(null);
  const [sync, setSync] = useState<SyncState>({ state: 'idle' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);

  const runSync = useCallback(async () => {
    const token = auth.driveToken();
    if (!token) return setSync({ state: 'needs-drive' });
    if (running.current) return;
    running.current = true;
    setSync({ state: 'syncing' });
    try {
      const r = await syncNow(token);
      setSync({ state: 'ok', at: r.at });
    } catch (e) {
      if (e instanceof AuthExpired) {
        auth.clearDriveToken();
        setSync({ state: 'needs-drive' });
      } else setSync({ state: 'error', msg: auth.friendlyError(e) });
    } finally {
      running.current = false;
    }
  }, []);

  // Restore a remembered session. Signed-out visitors never load Firebase.
  useEffect(() => {
    if (!auth.wasSignedIn()) return;
    let off = () => {};
    let dead = false;
    auth
      .watchAuth((u) => {
        setUser(u);
        if (u) void runSync();
      })
      .then((f) => {
        if (dead) f();
        else off = f;
      })
      .catch((e) => setErr(auth.friendlyError(e)));
    return () => {
      dead = true;
      off();
    };
  }, [runSync]);

  // Debounced push of local edits.
  useEffect(() => {
    if (!user) return;
    let t: ReturnType<typeof setTimeout>;
    const h = (e: Event) => {
      if ((e as StoreEvent).detail.remote) return;
      clearTimeout(t);
      t = setTimeout(() => void runSync(), 2500);
    };
    window.addEventListener(EVT, h);
    return () => {
      clearTimeout(t);
      window.removeEventListener(EVT, h);
    };
  }, [user, runSync]);

  const wrap = async (fn: () => Promise<auth.Who | undefined>) => {
    setErr('');
    setBusy(true);
    try {
      const u = await fn();
      if (u) {
        setUser(u);
        await runSync();
      }
    } catch (e) {
      setErr(auth.friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return {
    user,
    sync,
    err,
    busy,
    google: () => wrap(() => auth.signInPopup('google')),
    github: () => wrap(() => auth.signInPopup('github')),
    email: (email: string, pw: string, create: boolean) => wrap(() => auth.signInEmail(email, pw, create)),
    reset: (email: string) =>
      wrap(async () => {
        await auth.resetPassword(email);
        return undefined;
      }),
    connectDrive: () => wrap(() => auth.signInPopup('google')),
    syncNow: runSync,
    signOut: () =>
      wrap(async () => {
        await auth.signOutUser();
        setUser(null);
        setSync({ state: 'idle' });
        return undefined;
      }),
  };
}
export type Session = ReturnType<typeof useSession>;
