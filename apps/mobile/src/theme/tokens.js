/**
 * BairHo design tokens: the SINGLE source of truth for colours, spacing, radii and type.
 *
 * Plain CommonJS on purpose: tailwind.config.js (Node) requires this file directly,
 * and TypeScript code imports it via `@/theme`. Change a value here and both
 * NativeWind classes (e.g. `bg-primary-600`) and JS styles update together.
 *
 * Accessibility: `primary.600` (#C93C16) is the darkest-needed shade for white text
 * (5.07:1, WCAG AA). `primary.500` is for accents / large display text only (3.39:1).
 */

const colors = {
  primary: {
    50: '#FFF4EE',
    100: '#FFE4D5',
    200: '#FFC6AA',
    300: '#FF9F74',
    400: '#FB743D',
    500: '#F05A28',
    600: '#C93C16',
    700: '#B43418',
    800: '#8F2C1A',
    900: '#742818',
  },
  ink: {
    0: '#FFFFFF',
    50: '#F7F7F8',
    100: '#EEEFF1',
    200: '#DEE0E4',
    300: '#C4C7CE',
    400: '#9A9FA9',
    500: '#6E7380',
    600: '#525764',
    700: '#3B3F49',
    800: '#24272E',
    900: '#16181D',
    950: '#0F1115',
  },
  success: { 50: '#F0FDF4', 600: '#15803D' },
  warning: { 50: '#FFFBEB', 600: '#B45309' },
  danger: { 50: '#FEF2F2', 600: '#DC2626' },
  info: { 50: '#EFF6FF', 600: '#2563EB' },
};

/** 4-pt spacing scale (px). Tailwind: p-1 = 4, p-2 = 8, p-4 = 16 … (default Tailwind scale matches). */
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
};

const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

/** Type scale: [fontSize, lineHeight] in px. */
const typography = {
  caption: [12, 16],
  body: [15, 22],
  bodyLg: [17, 24],
  title: [20, 26],
  headline: [26, 32],
  display: [34, 40],
};

/** Minimum touch target size (Apple HIG / Material guidance). */
const touchTarget = 48;

module.exports = { colors, spacing, radii, typography, touchTarget };
