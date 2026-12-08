/**
 * Cartomancer - UI Theme Definitions
 * Presentation-only theme registry. Nothing here affects map pixels or state;
 * it only swaps CSS custom properties on <html data-theme="…">.
 */

export type UiThemeId = 'guildhall' | 'parchment';
export type UiThemePreference = UiThemeId | 'system';

export interface UiThemeDefinition {
  id: UiThemeId;
  /** Human name shown in tooltips and the theme menu. */
  name: string;
  /** One-line flavor text for the picker. */
  tagline: string;
  /** Swatch preview trio: [surface, accent, highlight]. */
  swatches: [string, string, string];
  /** <meta name="theme-color"> so mobile browser chrome matches. */
  browserColor: string;
}

export const UI_THEMES: Record<UiThemeId, UiThemeDefinition> = {
  guildhall: {
    id: 'guildhall',
    name: 'Guild Hall at Dusk',
    tagline: 'Walnut panels, lamplight and burnished brass',
    swatches: ['#241d16', '#d9a757', '#8fa97b'],
    browserColor: '#15110d',
  },
  parchment: {
    id: 'parchment',
    name: 'Sunlit Parchment',
    tagline: 'Vellum panels, sepia ink and terracotta',
    swatches: ['#f8efd9', '#a6762c', '#3f6b4e'],
    browserColor: '#eee1c4',
  },
};

export const DEFAULT_UI_THEME_ID: UiThemeId = 'guildhall';
