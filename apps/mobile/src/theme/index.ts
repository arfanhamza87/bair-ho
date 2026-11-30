// Typed entry point for design tokens in TypeScript code.
// Prefer NativeWind classes in components; use these for APIs that need raw values
// (icon colours, navigation themes, ActivityIndicator, StatusBar).
import tokens from './tokens';

export const { colors, fonts, typography, spacing, radii, touchTarget, screenPadding } = tokens;
