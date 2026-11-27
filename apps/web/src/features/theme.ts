import { useEffect, useState } from 'react';

export type WebTheme = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'medishield-theme';

function applyTheme(theme: WebTheme) {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}

export function useWebTheme(): [WebTheme, (next: WebTheme) => void] {
  const [theme, setThemeState] = useState<WebTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as WebTheme | null;
      return saved === 'dark' || saved === 'light' || saved === 'system' ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  return [theme, setThemeState];
}
