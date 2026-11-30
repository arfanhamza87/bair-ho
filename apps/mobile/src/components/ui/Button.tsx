import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

const containerVariants = {
  primary: 'bg-primary-600',
  secondary: 'bg-ink-0 border border-ink-200',
  ghost: 'bg-transparent',
} as const;

const labelVariants = {
  primary: 'text-ink-0',
  secondary: 'text-ink-900',
  ghost: 'text-primary-600',
} as const;

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: keyof typeof containerVariants;
  loading?: boolean;
  className?: string;
}

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  className,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled) || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => ({ opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1 })}
      className={cn(
        'min-h-12 flex-row items-center justify-center rounded-md px-6',
        containerVariants[variant],
        className,
      )}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.ink[0] : colors.primary[600]} />
      ) : (
        <AppText variant="bodyLg" className={cn('font-semibold', labelVariants[variant])}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}
