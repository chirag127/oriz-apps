import { Badge } from '@chirag127/oriz-shell/ui/badge';
import {
  ArrowUpRightIcon,
  BadgeCheckIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  WifiOffIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFavs, useHistory } from '../../lib/store';
import { byHref, CATS, type Cat, catOf, POPULAR, TOOLS, type Tool } from '../../lib/tools';

const H2 = 'text-lg font-semibold tracking-tight';

function Tile({
  t,
  favs,
  toggleFav,
  open,
}: {
  t: Tool;
  favs: string[];
  toggleFav: (h: string) => void;
  open: (h: string) => void;
}) {
  const c = catOf(t.cat);
  const fav = favs.includes(t.href);
  return (
    <li className="group relative flex min-h-14 items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary/40 hover:shadow-sm">
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${c.tint}`} aria-hidden="true">
        <c.Icon className="size-5" />
      </span>
      <a
        href={t.href}
        onClick={() => open(t.href)}
        className="min-w-0 flex-1 font-medium after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
      >
        <span className="flex items-center gap-2">
          <span className="truncate">{t.name}</span>
          {POPULAR.includes(t.href) && (
            <Badge variant="secondary" className="shrink-0">
              Popular
            </Badge>
          )}
        </span>
        <span className="block truncate text-sm text-muted-foreground">{t.desc}</span>
      </a>
      <button
        type="button"
        onClick={() => toggleFav(t.href)}
        aria-pressed={fav}
        aria-label={`${fav ? 'Remove' : 'Add'} ${t.name} ${fav ? 'from' : 'to'} favorites`}
        className="relative z-10 grid size-11 place-items-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <StarIcon
          aria-hidden="true"
          className={`size-5 ${fav ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`}
        />
      </button>
    </li>
  );
}

export default function Home() {
  const [online, setOnline] = useState(true);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<Cat | 'all'>('all');
  const { favs, toggle: toggleFav } = useFavs();
  const { recent, open } = useHistory();
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const u = () => setOnline(navigator.onLine);
    u();
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input,textarea');
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('online', u);
    window.addEventListener('offline', u);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('online', u);
      window.removeEventListener('offline', u);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter(
      (t) =>
        (tab === 'all' || t.cat === tab) &&
        (!s || t.name.toLowerCase().includes(s) || t.desc.toLowerCase().includes(s) || t.cat.includes(s)),
    );
  }, [q, tab]);
  const favTools = favs.map(byHref).filter(Boolean) as Tool[];
  const recentTools = recent.map(byHref).filter(Boolean) as Tool[];

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex-1 basis-72">
          <span className="sr-only">Search tools</span>
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={search}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && shown[0]) {
                open(shown[0].href);
                location.href = shown[0].href;
              }
              if (e.key === 'Escape') setQ('');
            }}
            placeholder={`Search ${TOOLS.length} tools...`}
            className="h-12 w-full rounded-xl border bg-card pr-16 pl-10 text-base shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <kbd className="absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border bg-muted px-1.5 text-xs text-muted-foreground sm:block">
            Ctrl K
          </kbd>
        </label>
        <Badge
          variant="outline"
          className={`h-8 gap-2 px-3 text-sm ${online ? 'sr-only' : ''}`}
          data-testid="status"
          aria-live="polite"
        >
          <span
            aria-hidden="true"
            className={`size-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`}
          />
          {online ? 'Online' : 'Offline: tools still work'}
        </Badge>
      </div>

      <ul
        className="flex flex-wrap gap-2 text-sm [&>li]:rounded-full [&>li]:border [&>li]:bg-card [&>li]:px-3 [&>li]:py-1.5 [&_svg]:text-emerald-600 dark:[&_svg]:text-emerald-400"
        aria-label="Why Oriz"
      >
        <li className="flex items-center gap-2">
          <ShieldCheckIcon aria-hidden="true" className="size-4" /> Files never leave your browser
        </li>
        <li className="flex items-center gap-2">
          <WifiOffIcon aria-hidden="true" className="size-4" /> Works offline
        </li>
        <li className="flex items-center gap-2">
          <BadgeCheckIcon aria-hidden="true" className="size-4" /> Free, no signup
        </li>
      </ul>

      <section aria-labelledby="cats-h">
        <h2 id="cats-h" className={`mb-3 ${H2}`}>
          Categories
        </h2>
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))]">
          {CATS.map((c) => {
            const list = TOOLS.filter((t) => t.cat === c.id);
            return (
              <li
                key={c.id}
                className="group relative flex flex-col gap-3 rounded-xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <span className={`grid size-10 place-items-center rounded-lg ${c.tint}`} aria-hidden="true">
                    <c.Icon className="size-5" />
                  </span>
                  <Badge variant="secondary">{list.length} tools</Badge>
                </div>
                <a
                  href={`/${c.id}/`}
                  className="font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {c.name} tools
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="ml-1 inline size-4 opacity-0 transition group-hover:opacity-100"
                  />
                </a>
                <p className="text-sm text-muted-foreground">{c.desc}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {favTools.length || recentTools.length ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="fav-h">
            <h2 id="fav-h" className={`mb-3 ${H2}`}>
              Favorites
            </h2>
            {favTools.length ? (
              <ul className="grid gap-2">
                {favTools.map((t) => (
                  <Tile key={t.href} t={t} favs={favs} toggleFav={toggleFav} open={open} />
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-muted-foreground">
                <StarIcon aria-hidden="true" className="size-5" /> Tap the star on any tool to pin it here.
              </p>
            )}
          </section>
          <section aria-labelledby="rec-h">
            <h2 id="rec-h" className={`mb-3 ${H2}`}>
              Recent
            </h2>
            {recentTools.length ? (
              <ul className="grid gap-2">
                {recentTools.slice(0, 4).map((t) => (
                  <Tile key={t.href} t={t} favs={favs} toggleFav={toggleFav} open={open} />
                ))}
              </ul>
            ) : (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-4 text-muted-foreground">
                <span className="flex-1">Tools you open will appear here.</span>
              </div>
            )}
          </section>
        </div>
      ) : (
        <section aria-labelledby="pop-h">
          <h2 id="pop-h" className={`mb-3 ${H2}`}>
            Popular tools
          </h2>
          <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
            {POPULAR.map(byHref)
              .filter(Boolean)
              .map((t) => (
                <Tile key={(t as Tool).href} t={t as Tool} favs={favs} toggleFav={toggleFav} open={open} />
              ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all-h">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="all-h" className={H2}>
            All tools <span className="normal-case">({shown.length})</span>
          </h2>
          <fieldset className="flex flex-wrap gap-1.5 border-0 p-0">
            <legend className="sr-only">Filter by category</legend>
            {(['all', ...CATS.map((c) => c.id)] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-9 rounded-full border px-3 text-sm transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${tab === id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted'}`}
              >
                {id === 'all' ? 'All' : catOf(id).name}
              </button>
            ))}
          </fieldset>
        </div>
        {shown.length ? (
          <div className="grid gap-6">
            {CATS.filter((c) => shown.some((t) => t.cat === c.id)).map((c) => (
              <div key={c.id} id={`cat-${c.id}`} className="scroll-mt-20">
                <h3 className="mb-2 flex items-center gap-2 font-medium">
                  <c.Icon aria-hidden="true" className="size-4" /> {c.name}
                  <Badge variant="outline">{shown.filter((t) => t.cat === c.id).length}</Badge>
                </h3>
                <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
                  {shown
                    .filter((t) => t.cat === c.id)
                    .map((t) => (
                      <Tile key={t.href} t={t} favs={favs} toggleFav={toggleFav} open={open} />
                    ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
            No tools match "{q}".
          </p>
        )}
      </section>
    </div>
  );
}
