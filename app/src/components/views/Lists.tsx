import { Button } from '@chirag127/oriz-shell/ui/button';
import { StarIcon } from 'lucide-react';
import { useFavs, useHistory } from '../../lib/store';
import { byHref, type Tool } from '../../lib/tools';

function List({ items, empty, onOpen }: { items: Tool[]; empty: string; onOpen: (h: string) => void }) {
  if (!items.length) {
    return <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
      {items.map((t) => (
        <li key={t.href} className="rounded-xl border bg-card p-3">
          <a href={t.href} onClick={() => onOpen(t.href)} className="block font-medium hover:underline">
            {t.name}
          </a>
          <span className="block text-sm text-muted-foreground">{t.desc}</span>
        </li>
      ))}
    </ul>
  );
}

export function Favorites() {
  const { favs, toggle } = useFavs();
  const { open } = useHistory();
  const items = favs.map(byHref).filter(Boolean) as Tool[];
  return (
    <div className="grid gap-4">
      <List items={items} empty="No favorites yet. Tap the star on any tool." onOpen={open} />
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Remove favorites">
          {items.map((t) => (
            <li key={t.href}>
              <Button variant="outline" size="sm" onClick={() => toggle(t.href)}>
                <StarIcon aria-hidden="true" className="size-4 fill-amber-400 text-amber-500" /> Remove{' '}
                {t.name}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function History() {
  const { recent, open, clear } = useHistory();
  const items = recent.map(byHref).filter(Boolean) as Tool[];
  return (
    <div className="grid gap-4">
      <List items={items} empty="Tools you open will appear here." onOpen={open} />
      {items.length > 0 && (
        <div>
          <Button variant="outline" onClick={clear}>
            Clear history
          </Button>
        </div>
      )}
    </div>
  );
}
