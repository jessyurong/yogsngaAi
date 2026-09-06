import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'yogsnga-appearance';
export const THEMES = ['coffee', 'campus', 'midnight'];

const META_THEME = {
  coffee: '#faf8f4',
  campus: '#f7f8f2',
  midnight: '#181715',
};

function isKnownTheme(value) {
  return THEMES.includes(value);
}

function getInitialTheme() {
  const existing = document.documentElement.getAttribute('data-theme');
  if (isKnownTheme(existing)) return existing;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isKnownTheme(stored)) return stored;
  } catch (e) {
    // ignore storage errors
  }
  return 'coffee';
}

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // storage unavailable — theme still applies for this session
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', META_THEME[theme]);
  }, [theme]);

  const setTheme = useCallback((next) => {
    if (!isKnownTheme(next)) return;
    setThemeState(next);
  }, []);

  return { theme, setTheme };
}
