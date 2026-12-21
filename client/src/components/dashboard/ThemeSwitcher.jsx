import { useState } from 'react';
import { Check } from 'lucide-react';
import { THEMES, getTheme, setTheme } from '../../lib/theme';

export default function ThemeSwitcher() {
  const [current, setCurrent] = useState(getTheme);

  return (
    <div role="group" aria-label="Colour theme" className="flex flex-wrap items-center gap-2">
      {THEMES.map((theme) => {
        const active = theme.id === current;
        return (
          <button
            key={theme.id}
            type="button"
            aria-pressed={active}
            onClick={() => setCurrent(setTheme(theme.id))}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-200 ${
              active
                ? 'border-accent-600 bg-accent-600/10 text-accent-800'
                : 'border-neutral-200 bg-white text-neutral-600 hover:border-accent-600/40 hover:text-neutral-950'
            }`}
          >
            <span
              aria-hidden="true"
              className="flex h-4 w-4 items-center justify-center rounded-full"
              style={{ backgroundColor: theme.swatch }}
            >
              {active ? <Check size={10} strokeWidth={4} className="text-white" /> : null}
            </span>
            {theme.label}
          </button>
        );
      })}
    </div>
  );
}
