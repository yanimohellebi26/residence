import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { nextTheme, setTheme, subscribeTheme } from '../utils/theme';

export function ThemeButton() {
  const next = useSyncExternalStore(subscribeTheme, nextTheme);
  const label = next === 'clair' ? 'Passer en clair' : 'Passer en sombre';
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} onClick={() => setTheme(next)}>
      {next === 'clair' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
