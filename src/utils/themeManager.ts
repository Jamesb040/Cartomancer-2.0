/**
 * Cartomancer - Theme Manager
 * Resolves the stored preference (explicit theme or "follow the system") and
 * paints <html data-theme="…"> plus the browser theme-color meta tag.
 * Storage key: `cartomancer_ui_theme`.
 */

import {
  DEFAULT_UI_THEME_ID,
  UI_THEMES,
  UiThemeId,
  UiThemePreference,
} from '../data/themes';

export const UI_THEME_STORAGE_KEY = 'cartomancer_ui_theme';

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

/** Reads the saved preference without throwing in restricted storage modes. */
export function readStoredThemePreference(): UiThemePreference {
  try {
    const stored = localStorage.getItem(UI_THEME_STORAGE_KEY);
    if (stored === 'guildhall' || stored === 'parchment' || stored === 'system') {
      return stored;
    }
  } catch {
    // Storage unavailable (private mode / sandbox) — fall through to default.
  }
  return DEFAULT_UI_THEME_ID;
}

export function persistThemePreference(preference: UiThemePreference): void {
  try {
    localStorage.setItem(UI_THEME_STORAGE_KEY, preference);
  } catch {
    // Non-fatal: the theme still applies for this session.
  }
}

export function systemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(SYSTEM_DARK_QUERY).matches;
}

/** Collapses "system" into a concrete theme id. */
export function resolveThemeId(preference: UiThemePreference): UiThemeId {
  if (preference === 'system') {
    return systemPrefersDark() ? 'guildhall' : 'parchment';
  }
  return preference;
}

/** Paints the resolved theme onto the document. Safe to call before render. */
export function applyTheme(preference: UiThemePreference): UiThemeId {
  const themeId = resolveThemeId(preference);
  const theme = UI_THEMES[themeId] ?? UI_THEMES[DEFAULT_UI_THEME_ID];
  const root = document.documentElement;

  root.setAttribute('data-theme', theme.id);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme.browserColor);
  }

  return theme.id;
}

/** Applies the stored preference immediately (called before React mounts). */
export function applyStoredTheme(): UiThemeId {
  return applyTheme(readStoredThemePreference());
}

/**
 * Keeps a "system" preference live when the OS switches appearance.
 * Returns a disposer.
 */
export function watchSystemTheme(): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => undefined;
  }
  const media = window.matchMedia(SYSTEM_DARK_QUERY);
  const handleChange = () => {
    if (readStoredThemePreference() === 'system') {
      applyTheme('system');
    }
  };
  media.addEventListener('change', handleChange);
  return () => media.removeEventListener('change', handleChange);
}
