import { Button } from '@chirag127/oriz-shell/ui/button';
import { Input } from '@chirag127/oriz-shell/ui/input';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { useEffect, useState } from 'react';
import * as push from '../../lib/push';
import type { Session } from '../../lib/session';
import { TOPICS, useStored } from '../../lib/store';

const NONE: string[] = [];

function Push({ uid }: { uid: string }) {
  const [topics, setTopics] = useStored<string[]>('topics', NONE);
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    setOn(!!push.pushToken());
    push.pushSupported().then(setOk, () => setOk(false));
  }, []);
  const run = (fn: () => Promise<unknown>, done: string) => {
    setMsg('');
    fn().then(
      () => setMsg(done),
      (e) => setMsg(e instanceof Error ? e.message : String(e)),
    );
  };
  const toggle = (id: string) => {
    const n = topics.includes(id) ? topics.filter((t) => t !== id) : [...topics, id];
    setTopics(n);
    if (on) run(() => push.updateTopics(uid, n), 'Topics saved.');
  };
  return (
    <section aria-labelledby="push-h" className="grid gap-3 rounded-xl border bg-card p-4">
      <h2 id="push-h" className="font-semibold">
        Push notifications
      </h2>
      {ok === false && (
        <p className="text-sm text-muted-foreground">This browser does not support web push.</p>
      )}
      <fieldset className="grid gap-2 border-0 p-0">
        <legend className="sr-only">Topics</legend>
        {TOPICS.map((t) => (
          <label key={t.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={topics.includes(t.id)}
              onChange={() => toggle(t.id)}
              className="size-4"
            />
            {t.label}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        {on ? (
          <Button
            variant="outline"
            onClick={() =>
              run(async () => {
                await push.disablePush();
                setOn(false);
              }, 'Push turned off.')
            }
          >
            Turn off push
          </Button>
        ) : (
          <Button
            disabled={ok === false || !topics.length}
            onClick={() =>
              run(async () => {
                await push.enablePush(uid, topics);
                setOn(true);
              }, 'Push turned on.')
            }
          >
            Turn on push
          </Button>
        )}
      </div>
      {!on && !topics.length && (
        <p className="text-sm text-muted-foreground">Pick at least one topic first.</p>
      )}
      <p role="status" className="text-sm">
        {msg}
      </p>
    </section>
  );
}

export default function Account({ s, online }: { s: Session; online: boolean }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const off = !online || s.busy;

  if (s.user) {
    const sy = s.sync;
    return (
      <div className="grid max-w-2xl gap-4">
        <section aria-labelledby="who-h" className="grid gap-3 rounded-xl border bg-card p-4">
          <h2 id="who-h" className="font-semibold">
            Signed in as {s.user.name}
          </h2>
          <p role="status" className="text-sm text-muted-foreground">
            {sy.state === 'syncing' && 'Syncing with Google Drive...'}
            {sy.state === 'ok' && `Synced at ${new Date(sy.at).toLocaleTimeString()}.`}
            {sy.state === 'idle' && 'Not synced yet.'}
            {sy.state === 'needs-drive' && 'Google Drive is not connected. Connect it to sync your data.'}
            {sy.state === 'error' && sy.msg}
          </p>
          <div className="flex flex-wrap gap-2">
            {sy.state === 'needs-drive' ? (
              <Button onClick={s.connectDrive} disabled={off}>
                Connect Google Drive
              </Button>
            ) : (
              <Button onClick={() => void s.syncNow()} disabled={off || sy.state === 'syncing'}>
                Sync now
              </Button>
            )}
            <Button variant="outline" onClick={s.signOut} disabled={s.busy}>
              Sign out
            </Button>
          </div>
        </section>
        <Push uid={s.user.uid} />
        {s.err && (
          <p role="alert" className="text-sm text-destructive">
            {s.err}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="grid max-w-xl gap-4">
      <p className="text-muted-foreground">
        Optional. Sign in to sync settings, favorites, history, scenarios and AI keys through your own Google
        Drive. Google sign-in also connects Drive.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={s.google} disabled={off}>
          Continue with Google
        </Button>
        <Button variant="outline" onClick={s.github} disabled={off}>
          Continue with GitHub
        </Button>
      </div>
      <form
        className="grid gap-3 rounded-xl border bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          s.email(email, pw, false);
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="em">Email</Label>
          <Input
            id="em"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pw">Password</Label>
          <Input
            id="pw"
            type="password"
            autoComplete="current-password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={off}>
            Sign in
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={off || !email || pw.length < 6}
            onClick={() => s.email(email, pw, true)}
          >
            Create account
          </Button>
          <Button type="button" variant="ghost" disabled={off || !email} onClick={() => s.reset(email)}>
            Reset password
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Email accounts keep data on this device only. Sign in with Google to sync.
        </p>
      </form>
      {!online && (
        <p className="text-sm text-muted-foreground">You are offline. Sign-in needs a connection.</p>
      )}
      {s.err && (
        <p role="alert" className="text-sm text-destructive">
          {s.err}
        </p>
      )}
    </div>
  );
}
