/**
 * Cartomancer - Theme Swatches
 * A tiny brass segmented swatch used in the nav bar. Purely presentational.
 */

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { UI_THEMES, UiThemeId } from '../data/themes';

interface ThemeSwatchesProps {
  theme: UiThemeId;
  onSelect: (theme: UiThemeId) => void;
}

const ORDER: UiThemeId[] = ['guildhall', 'parchment'];

export const ThemeSwatches: React.FC<ThemeSwatchesProps> = React.memo(({ theme, onSelect }) => {
  return (
    <div
      id="theme-swatches"
      className="flex items-center gap-1 rounded-full p-0.5 border border-line bg-card"
      role="group"
      aria-label="Workshop lighting"
    >
      {ORDER.map((id) => {
        const definition = UI_THEMES[id];
        const isActive = theme === id;
        return (
          <button
            key={id}
            id={`theme-swatch-${id}`}
            type="button"
            onClick={() => onSelect(id)}
            title={`${definition.name} — ${definition.tagline}`}
            aria-pressed={isActive}
            className={`relative flex items-center gap-1.5 h-6 pl-1 pr-2 rounded-full text-[10.5px] font-bold transition-all duration-200 cursor-pointer ${
              isActive ? 'bg-raised text-ink' : 'text-ink-faint hover:text-ink-soft'
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border"
              style={{
                background: `linear-gradient(135deg, ${definition.swatches[0]}, ${definition.swatches[1]})`,
                borderColor: isActive ? definition.swatches[1] : 'var(--border-strong)',
                boxShadow: isActive ? `0 0 8px ${definition.swatches[1]}66` : 'none',
              }}
            />
            {id === 'guildhall' ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
          </button>
        );
      })}
    </div>
  );
});
