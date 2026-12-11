import { Button } from '@chirag127/oriz-shell/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@chirag127/oriz-shell/ui/card';
import { CloudOffIcon, LogInIcon, WifiIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

const APPS = [
  { href: '/pdf/', name: 'PDF tools', desc: 'Merge, split and compress PDFs.' },
  { href: '/images/', name: 'Image tools', desc: 'Resize and convert images.' },
  { href: '/text/', name: 'Text tools', desc: 'Count, case and diff text.' },
  { href: '/money/', name: 'Money tools', desc: 'Loan and SIP calculators.' },
];

export default function Dashboard() {
  const [user, setUser] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const u = () => setOnline(navigator.onLine);
    u();
    window.addEventListener('online', u);
    window.addEventListener('offline', u);
    return () => {
      window.removeEventListener('online', u);
      window.removeEventListener('offline', u);
    };
  }, []);
  const go = (k: 'google' | 'github') => {
    setErr('');
    import('../auth')
      .then((m) => m.signIn(k))
      .then(
        (u) => setUser(u.displayName ?? u.email),
        (e: { code?: string }) => setErr(String(e.code ?? e)),
      );
  };
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              {user ? `Signed in as ${user}` : 'Sign in to sync settings across devices.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button onClick={() => go('google')} disabled={!online}>
              <LogInIcon aria-hidden="true" /> Google
            </Button>
            <Button variant="outline" onClick={() => go('github')} disabled={!online}>
              <LogInIcon aria-hidden="true" /> GitHub
            </Button>
            {err && (
              <p role="alert" className="w-full text-sm text-destructive">
                {err}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>The app shell is cached and works offline.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-sm" data-testid="status">
            {online ? (
              <WifiIcon aria-hidden="true" className="size-4" />
            ) : (
              <CloudOffIcon aria-hidden="true" className="size-4" />
            )}
            {online ? 'Online' : 'Offline'}
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="apps-h">
        <h2 id="apps-h" className="mb-3 text-lg font-semibold">
          Your tools
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {APPS.map((a) => (
            <li key={a.href}>
              <a href={a.href} className="block rounded-xl border p-4 hover:bg-muted">
                <span className="font-medium">{a.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{a.desc}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
