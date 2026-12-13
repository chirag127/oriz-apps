import { applyTheme, writeTheme } from '@chirag127/oriz-shell/client';
import { Button } from '@chirag127/oriz-shell/ui/button';
import { DEFAULT_SETTINGS, type Settings as S, useStored } from '../../lib/store';

const CHOICES: S['theme'][] = ['system', 'light', 'dark'];

export default function Settings() {
  const [s, setS] = useStored<S>('settings', DEFAULT_SETTINGS);
  const pick = (theme: S['theme']) => {
    setS({ ...s, theme });
    writeTheme(theme);
    applyTheme(document.documentElement, theme, matchMedia('(prefers-color-scheme: dark)').matches);
  };
  return (
    <fieldset className="grid max-w-xl gap-3 rounded-xl border bg-card p-4">
      <legend className="px-1 font-medium">Theme</legend>
      <div className="flex flex-wrap gap-2">
        {CHOICES.map((c) => (
          <Button
            key={c}
            variant={s.theme === c ? 'default' : 'outline'}
            aria-pressed={s.theme === c}
            onClick={() => pick(c)}
          >
            {c[0].toUpperCase() + c.slice(1)}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
