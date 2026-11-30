import { Text, type TextProps } from 'react-native';

import { cn } from '@/utils/cn';

const variants = {
  display: 'text-display font-bold text-ink-950',
  headline: 'text-headline font-bold text-ink-950',
  title: 'text-title font-semibold text-ink-900',
  bodyLg: 'text-bodyLg text-ink-700',
  body: 'text-body text-ink-700',
  caption: 'text-caption text-ink-500',
} as const;

export type AppTextVariant = keyof typeof variants;

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  className?: string;
}

/** The only text component screens should use, so typography stays consistent. */
export function AppText({ variant = 'body', className, ...rest }: AppTextProps) {
  const isHeading = variant === 'display' || variant === 'headline' || variant === 'title';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      className={cn(variants[variant], className)}
      {...rest}
    />
  );
}
