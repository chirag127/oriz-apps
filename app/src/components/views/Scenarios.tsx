import { Button } from '@chirag127/oriz-shell/ui/button';
import { Input } from '@chirag127/oriz-shell/ui/input';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { Textarea } from '@chirag127/oriz-shell/ui/textarea';
import { useState } from 'react';
import { type Scenario, useStored } from '../../lib/store';
import { TOOLS } from '../../lib/tools';

const NONE: Scenario[] = [];

export default function Scenarios() {
  const [list, setList] = useStored<Scenario[]>('scenarios', NONE);
  const [name, setName] = useState('');
  const [tool, setTool] = useState('');
  const [notes, setNotes] = useState('');
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setList((p) => [{ id: crypto.randomUUID(), name: name.trim(), tool, notes, at: Date.now() }, ...p]);
    setName('');
    setNotes('');
  };
  return (
    <div className="grid gap-6">
      <form onSubmit={add} className="grid max-w-2xl gap-3 rounded-xl border bg-card p-4">
        <div className="grid gap-1.5">
          <Label htmlFor="sc-name">Scenario name</Label>
          <Input id="sc-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="sc-tool">Tool</Label>
          <select
            id="sc-tool"
            value={tool}
            onChange={(e) => setTool(e.target.value)}
            className="h-9 rounded-md border bg-background px-2"
          >
            <option value="">Any tool</option>
            {TOOLS.map((t) => (
              <option key={t.href} value={t.href}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="sc-notes">Notes and inputs</Label>
          <Textarea id="sc-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
        </div>
        <div>
          <Button type="submit">Save scenario</Button>
        </div>
      </form>
      {list.length ? (
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
          {list.map((s) => (
            <li key={s.id} className="grid gap-2 rounded-xl border bg-card p-4">
              <h3 className="font-medium">{s.name}</h3>
              {s.tool && (
                <a href={s.tool} className="text-sm underline">
                  {TOOLS.find((t) => t.href === s.tool)?.name ?? s.tool}
                </a>
              )}
              {s.notes && <p className="text-sm whitespace-pre-wrap text-muted-foreground">{s.notes}</p>}
              <p className="text-sm text-muted-foreground">Saved {new Date(s.at).toLocaleDateString()}</p>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setList((p) => p.filter((x) => x.id !== s.id))}
                >
                  Delete {s.name}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
          No scenarios yet. Save one above.
        </p>
      )}
    </div>
  );
}
