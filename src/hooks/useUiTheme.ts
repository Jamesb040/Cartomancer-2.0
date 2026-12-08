/**
 * Cartomancer - UI Theme Hook
 * Small presentation hook owning the user's theme preference. Writes through
 * to <html data-theme> and localStorage; never touches map state.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { UiThemeId, UiThemePreference } from '../data/themes';
import {
  applyTheme,
  persistThemePreference,
  readStoredThemePreference,
  watchSystemTheme,
} from '../utils/themeManager';

export interface UseUiThemeResult {
  /** The concrete theme currently painted. */
  theme: UiThemeId;
  /** The raw preference, which may be 'system'. */
  preference: UiThemePreference;
  setPreference: (next: UiThemePreference) => void;
  /** Flips between the two concrete themes (and stops following the system). */
  toggleTheme: () => void;
}

export function useUiTheme(): UseUiThemeResult {
  const [preference, setPreferenceState] = useState<UiThemePreference>(() =>
    readStoredThemePreference()
  );
  const [theme, setTheme] = useState<UiThemeId>(() => applyTheme(readStoredThemePreference()));

  // Keep OS-driven changes flowing when the preference is "system".
  useEffect(() => watchSystemTheme(), []);

  // Mirror of the painted theme for event handlers that must not read state
  // through the render closure.
  const currentThemeRef = useRef(theme);
  currentThemeRef.current = theme;

  const setPreference = useCallback((next: UiThemePreference) => {
    setPreferenceState(next);
    persistThemePreference(next);
    setTheme(applyTheme(next));
  }, []);

  const toggleTheme = useCallback(() => {
    // Compute outside the state updater so the updater stays pure (StrictMode
    // may invoke it twice, and it must not touch the DOM or storage).
    const next: UiThemeId = currentThemeRef.current === 'guildhall' ? 'parchment' : 'guildhall';
    persistThemePreference(next);
    setPreferenceState(next);
    setTheme(applyTheme(next));
  }, []);

  return { theme, preference, setPreference, toggleTheme };
}
