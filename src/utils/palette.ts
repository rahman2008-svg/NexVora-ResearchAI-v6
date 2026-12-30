import { Appearance } from 'react-native';

/**
 * Colors for places a Tailwind class cannot reach: icon `color` props, `style` objects, gradients,
 * native component props. Anything styled with `className` uses a `light:` override instead.
 * The two palettes have the same keys, and the light values match the `light:` classes used across the app.
 */
export const darkPalette = {
  /** Screen background */
  bg: '#080914',
  /** Background of sheets, drawers and menus that sit above the screen */
  bgElevated: '#080914',
  /** Cards, list rows, message bubbles */
  surface: '#111426',
  /** Inputs, chips and controls that sit on a surface */
  surfaceRaised: '#1C2038',
  /** Pressed or selected state of a surface */
  surfaceActive: '#3F3F42',
  border: '#3F3F46',
  /** Hairlines between rows */
  borderSubtle: 'rgba(255,255,255,0.1)',
  text: '#FFFFFF',
  textSecondary: '#A5A9C5',
  textMuted: '#71717A',
  placeholder: '#A5A9C5',
  /** Icon on a screen or surface background */
  icon: '#FFFFFF',
  iconSecondary: '#A5A9C5',
  /** Accent used as text or an icon on the background */
  accent: '#00D5FF',
  /** Accent used as a fill behind dark text, eg. a primary button */
  accentFill: '#00D5FF',
  /** Text or icon on top of accentFill */
  onAccentFill: '#080914',
  /** Tinted background behind accent text */
  accentSurface: '#2E404B',
  success: '#6CE9A6',
  danger: '#F97066',
  dangerSurface: 'rgba(122,39,26,0.2)',
  warning: '#FCD34D',
  /** Fill of the high-contrast button (white in dark mode, near-black in light) */
  inverse: '#FFFFFF',
  /** Text or icon on top of inverse */
  onInverse: '#000000',
  /** Dimmed backdrop behind modals and sheets */
  scrim: 'rgba(0,0,0,0.5)',
  /** Faint overlay to lift something off its background */
  overlay: 'rgba(255,255,255,0.1)',
  overlaySubtle: 'rgba(255,255,255,0.05)',
};

export type Palette = typeof darkPalette;

export const lightPalette: Palette = {
  bg: '#FFFFFF',
  bgElevated: '#FFFFFF',
  surface: '#EDF2FA',
  surfaceRaised: '#E2E7EE',
  surfaceActive: '#D3D9E2',
  border: '#D3D4D4',
  borderSubtle: 'rgba(0,0,0,0.1)',
  text: '#080914',
  textSecondary: '#6F6F71',
  textMuted: '#9CA3AF',
  placeholder: '#9CA3AF',
  icon: '#080914',
  iconSecondary: '#6F6F71',
  accent: '#782BFF',
  accentFill: '#00D5FF',
  onAccentFill: '#080914',
  accentSurface: '#DBEEFB',
  success: '#039855',
  danger: '#D92D20',
  dangerSurface: '#FEE4E2',
  warning: '#B54708',
  inverse: '#080914',
  onInverse: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.5)',
  overlay: 'rgba(0,0,0,0.08)',
  overlaySubtle: 'rgba(0,0,0,0.04)',
};

export type ColorScheme = 'light' | 'dark';

/** The scheme the app is showing: the system's, or dark when the system does not report one. */
export function currentColorScheme(): ColorScheme {
  return Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
}

export function paletteFor(scheme: ColorScheme): Palette {
  return scheme === 'light' ? lightPalette : darkPalette;
}
