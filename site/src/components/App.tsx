import { useEffect, useState } from 'react';
import { useSession } from '../lib/session';
import Account from './views/Account';
import AiKeys from './views/AiKeys';
import Home from './views/Home';
import { Favorites, History } from './views/Lists';
import Scenarios from './views/Scenarios';
import Settings from './views/Settings';

export const VIEWS = [
  {
    id: 'home',
    label: 'Dashboard',
    blurb: 'Free tools that run in your browser. Your files never leave your device.',
  },
  { id: 'favorites', label: 'Favorites', blurb: 'Tools you pinned.' },
  { id: 'history', label: 'History', blurb: 'Tools you opened lately.' },
  { id: 'scenarios', label: 'Scenarios', blurb: 'Saved inputs and notes for your calculations.' },
  { id: 'ai-keys', label: 'AI keys', blurb: 'Your own API keys for AI features.' },
  { id: 'settings', label: 'Settings', blurb: 'Theme and preferences.' },
  { id: 'account', label: 'Account', blurb: 'Sign in, sync and notifications.' },
] as const;
export type ViewId = (typeof VIEWS)[number]['id'];

const parse = (): ViewId => {
  const id = location.hash.replace(/^#\/?/, '');
  return VIEWS.find((v) => v.id === id)?.id ?? 'home';
};

export default function App() {
  const [view, setView] = useState<ViewId>('home');
  const [online, setOnline] = useState(true);
  const session = useSession();

  useEffect(() => {
    const h = () => {
      setView(parse());
      for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-view]')) {
        if (a.dataset.view === parse()) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      }
    };
    const o = () => setOnline(navigator.onLine);
    h();
    o();
    window.addEventListener('hashchange', h);
    window.addEventListener('online', o);
    window.addEventListener('offline', o);
    return () => {
      window.removeEventListener('hashchange', h);
      window.removeEventListener('online', o);
      window.removeEventListener('offline', o);
    };
  }, []);

  useEffect(() => {
    document.title = `${VIEWS.find((v) => v.id === view)?.label} - Oriz App`;
  }, [view]);

  const meta = VIEWS.find((v) => v.id === view) ?? VIEWS[0];
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold tracking-tight sm:text-4xl">{meta.label}</h1>
      <p className="mb-6 text-lg text-muted-foreground">{meta.blurb}</p>
      {view === 'home' && <Home />}
      {view === 'favorites' && <Favorites />}
      {view === 'history' && <History />}
      {view === 'scenarios' && <Scenarios />}
      {view === 'ai-keys' && <AiKeys signedIn={!!session.user} />}
      {view === 'settings' && <Settings />}
      {view === 'account' && <Account s={session} online={online} />}
    </>
  );
}
