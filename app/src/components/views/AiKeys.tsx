import { Button } from '@chirag127/oriz-shell/ui/button';
import { Input } from '@chirag127/oriz-shell/ui/input';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { AI_PROVIDERS, useStored } from '../../lib/store';

const NONE: Record<string, string> = {};

export default function AiKeys({ signedIn }: { signedIn: boolean }) {
  const [keys, setKeys] = useStored<Record<string, string>>('aiKeys', NONE);
  return (
    <div className="grid max-w-2xl gap-4">
      <p role="note" className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
        Keys are stored as plain text on this device{signedIn ? ' and in your own Google Drive' : ''}. Any
        script on the page, including ad scripts, could read them. Use keys with low spending limits.
      </p>
      {AI_PROVIDERS.map((p) => (
        <div key={p.id} className="grid gap-1.5">
          <Label htmlFor={`k-${p.id}`}>{p.label} API key</Label>
          <div className="flex gap-2">
            <Input
              id={`k-${p.id}`}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={keys[p.id] ?? ''}
              onChange={(e) => setKeys((k) => ({ ...k, [p.id]: e.target.value }))}
            />
            <Button
              variant="outline"
              disabled={!keys[p.id]}
              onClick={() =>
                setKeys((k) => {
                  const { [p.id]: _drop, ...rest } = k;
                  return rest;
                })
              }
            >
              Clear
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
