import { useState } from 'react';
import { Coffee, GraduationCap, Moon, Palette } from 'lucide-react';
import { THEMES } from '../hooks/useTheme';

const THEME_META = {
  coffee: { label: 'Coffee', icon: Coffee },
  campus: { label: 'Campus', icon: GraduationCap },
  midnight: { label: 'Midnight', icon: Moon },
};

export default function ThemePicker({ theme, onSetTheme }) {
  const [open, setOpen] = useState(false);

  const ActiveIcon = (THEME_META[theme] || THEME_META.coffee).icon;

  const select = (name) => {
    onSetTheme(name);
    setOpen(false);
  };

  return (
    <div className="theme-picker">
      <button
        type="button"
        className="topbar-icon-btn"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${(THEME_META[theme] || THEME_META.coffee).label}`}
        title="Appearance"
      >
        {open ? (
          <Palette size={18} aria-hidden="true" />
        ) : (
          <ActiveIcon size={18} aria-hidden="true" />
        )}
      </button>

      {open && (
        <>
          <div className="theme-menu-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="theme-menu" role="menu" aria-label="Appearance themes">
            {THEMES.map((name) => {
              const meta = THEME_META[name];
              const Icon = meta.icon;
              const active = name === theme;
              return (
                <button
                  key={name}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  className={`theme-option ${active ? 'active' : ''}`}
                  onClick={() => select(name)}
                >
                  <span className="theme-option-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <span className="theme-option-label">{meta.label}</span>
                  {active && <span className="theme-option-check" aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
