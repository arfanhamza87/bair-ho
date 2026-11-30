/**
 * BAIRHO design tokens: the SINGLE source of truth for colours, type, spacing and radii.
 *
 * Plain CommonJS on purpose: tailwind.config.js (Node) requires this file directly,
 * and TypeScript imports it via `@/theme`. Change a value here and both NativeWind
 * classes (e.g. `bg-surface-card`, `text-content-secondary`) and JS styles update.
 *
 * Accessibility (WCAG AA, checked against the backgrounds below):
 * - accent.DEFAULT #E53935 is the brand red for icons, highlights and large elements.
 *   White text on it is 4.23:1, so filled buttons use accent.strong #D32F2F (4.98:1).
 * - Small red TEXT on dark surfaces uses accent.text #FF5A55 (5.01:1 on cards).
 * - content.muted (3.9:1) is for placeholders/disabled/decorative text only.
 */

const colors = {
  surface: {
    DEFAULT: '#101114', // app background
    secondary: '#191B20', // sections, tab bar, sheets
    card: '#22252B', // cards, inputs
    elevated: '#2A2E35', // pressed/raised states, skeleton highlight
  },
  line: {
    DEFAULT: '#2E3138', // hairline borders
    strong: '#3D414A', // input borders
  },
  accent: {
    DEFAULT: '#E53935',
    strong: '#D32F2F', // filled buttons (white text AA)
    pressed: '#B71C1C',
    text: '#FF5A55', // small red text on dark
    soft: '#E539351F', // 12% tint for chips/badges/selected states
  },
  content: {
    DEFAULT: '#FFFFFF', // primary text
    secondary: '#A5A8AE',
    muted: '#6F737B',
    inverse: '#101114', // text on light surfaces
  },
  light: '#F5F5F5', // secondary accent: light buttons/chips
  success: { DEFAULT: '#2EAD72', soft: '#2EAD721F' },
  warning: { DEFAULT: '#E6A23C', soft: '#E6A23C1F' },
  danger: { DEFAULT: '#FF5A55', soft: '#FF5A551F' },
  info: { DEFAULT: '#5B9BF0', soft: '#5B9BF01F' },
  overlay: '#000000B3', // modal backdrop (70%)
};

/** Plus Jakarta Sans family names (loaded in src/hooks/useAppFonts.ts). */
const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

/**
 * Type scale: [fontSize, lineHeight] in px.
 * hero = splash logo, display = large heading, heading = screen title, section = section heading,
 * cardTitle = card titles, body/bodySm = text, caption = meta, overline = small caps label,
 * price = price labels.
 */
const typography = {
  hero: [44, 52],
  display: [32, 38],
  heading: [26, 32],
  section: [20, 26],
  cardTitle: [16, 22],
  bodyLg: [17, 24],
  body: [15, 22],
  bodySm: [13, 18],
  caption: [12, 16],
  overline: [11, 14],
  price: [18, 22],
};

/** 4-pt spacing scale (px). Tailwind's default scale matches: p-1 = 4, p-4 = 16, p-6 = 24. */
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 48,
};

/** Corner radii: inputs/buttons md, cards lg, sheets xl, chips/avatars full. */
const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

/** Minimum touch target size (Apple HIG / Material guidance). */
const touchTarget = 48;

/** Standard horizontal screen padding (px). */
const screenPadding = 20;

module.exports = { colors, fonts, typography, spacing, radii, touchTarget, screenPadding };
