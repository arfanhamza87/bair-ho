import { Text, type TextProps } from 'react-native';

import { cn } from '@/utils/cn';

/** Size + default weight for each step of the type hierarchy. */
const variants = {
  hero: { size: 'text-hero', weight: 'extrabold', heading: true },
  display: { size: 'text-display', weight: 'extrabold', heading: true },
  heading: { size: 'text-heading', weight: 'bold', heading: true },
  section: { size: 'text-section', weight: 'bold', heading: true },
  cardTitle: { size: 'text-cardTitle', weight: 'semibold', heading: false },
  bodyLg: { size: 'text-bodyLg', weight: 'regular', heading: false },
  body: { size: 'text-body', weight: 'regular', heading: false },
  bodySm: { size: 'text-bodySm', weight: 'regular', heading: false },
  caption: { size: 'text-caption', weight: 'medium', heading: false },
  overline: { size: 'text-overline uppercase tracking-widest', weight: 'bold', heading: false },
  price: { size: 'text-price', weight: 'extrabold', heading: false },
} as const;

const weights = {
  regular: 'font-jakarta-regular',
  medium: 'font-jakarta-medium',
  semibold: 'font-jakarta-semibold',
  bold: 'font-jakarta-bold',
  extrabold: 'font-jakarta-extrabold',
} as const;

const tones = {
  primary: 'text-content',
  secondary: 'text-content-secondary',
  muted: 'text-content-muted',
  inverse: 'text-content-inverse',
  accent: 'text-accent-text',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
} as const;

export type AppTextVariant = keyof typeof variants;
export type AppTextWeight = keyof typeof weights;
export type AppTextTone = keyof typeof tones;

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  weight?: AppTextWeight;
  tone?: AppTextTone;
  /**
   * Layout/spacing classes only (margins, alignment). Set size, weight and colour
   * with the props above, because conflicting NativeWind classes don't reliably override.
   */
  className?: string;
}

/** The only text component screens should use, so typography stays consistent. */
export function AppText({
  variant = 'body',
  weight,
  tone,
  className,
  ...rest
}: AppTextProps) {
  const config = variants[variant];
  const resolvedTone: AppTextTone = tone ?? (variant === 'caption' ? 'secondary' : 'primary');
  return (
    <Text
      accessibilityRole={config.heading ? 'header' : undefined}
      className={cn(config.size, weights[weight ?? config.weight], tones[resolvedTone], className)}
      {...rest}
    />
  );
}
