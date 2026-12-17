/** Light, dark, or follow the phone. Stored on the device only. */
export type ThemePref = 'auto' | 'light' | 'dark';
export const THEME_PREFS: readonly ThemePref[] = ['auto', 'light', 'dark'];

const KEY = 'airlab.theme';

export function loadTheme(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

/** Sets data-theme on <html>; 'auto' removes it so the CSS follows prefers-color-scheme. */
export function applyTheme(pref: ThemePref): void {
  const root = document.documentElement;
  if (pref === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', pref);
}

export function saveTheme(pref: ThemePref): void {
  try {
    if (pref === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pref);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
  applyTheme(pref);
}
