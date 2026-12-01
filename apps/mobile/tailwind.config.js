const { colors, fonts, radii, typography } = require('./src/theme/tokens');

const fontSize = Object.fromEntries(
  Object.entries(typography).map(([name, [size, lineHeight]]) => [
    name,
    [`${size}px`, { lineHeight: `${lineHeight}px` }],
  ]),
);

// Custom fonts need one family per weight (Android cannot synthesise weights),
// so use `font-jakarta-bold` etc. instead of `font-bold`.
const fontFamily = Object.fromEntries(
  Object.entries(fonts).map(([weight, family]) => [`jakarta-${weight}`, [family]]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // The app is always dark (no dark: variants). 'class' stops NativeWind's web runtime
  // from crashing when it tries to follow the browser's colour scheme.
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      fontSize,
      fontFamily,
      borderRadius: Object.fromEntries(
        Object.entries(radii).map(([name, value]) => [name, `${value}px`]),
      ),
    },
  },
  plugins: [],
};
