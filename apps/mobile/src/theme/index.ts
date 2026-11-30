// Typed entry point for design tokens in TypeScript code.
// Prefer NativeWind classes in components; use these for APIs that need raw values
// (e.g. tab bar colours, icon colours, ActivityIndicator).
import tokens from './tokens';

export const { colors, spacing, radii, typography, touchTarget } = tokens;
