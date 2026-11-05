// ====================================================================
// themeStore.ts — Dark / light theme toggle. Saves the choice in
// localStorage and uses the system preference (prefers-color-scheme)
// as the default for first-time visitors.
// ====================================================================

import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'aisec-theme';

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore
  }
  // Fall back to the system preference for first-time visitors.
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

let currentTheme: Theme = getInitialTheme();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

// Apply the theme to the <html> element.
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else {
    root.removeAttribute('data-theme');
  }
}

// Call once on page load so the attribute is set before React mounts.
export function initTheme() {
  applyTheme(currentTheme);
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, () => currentTheme);
}

export function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, currentTheme);
  } catch {
    // ignore
  }
  applyTheme(currentTheme);
  emit();
}
