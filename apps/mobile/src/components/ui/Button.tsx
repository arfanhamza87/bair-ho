import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText, type AppTextTone } from './AppText';

type Variant = 'primary' | 'secondary' | 'light' | 'ghost' | 'destructive';
type Size = 'md' | 'sm';

const containerVariants: Record<Variant, string> = {
  primary: 'bg-accent-strong',
  secondary: 'bg-surface-card border border-line-strong',
  light: 'bg-light',
  ghost: 'bg-transparent',
  destructive: 'bg-danger-soft border border-danger',
};

const labelTone: Record<Variant, AppTextTone> = {
  primary: 'primary',
  secondary: 'primary',
  light: 'inverse',
  ghost: 'accent',
  destructive: 'danger',
};

const iconColor: Record<Variant, string> = {
  primary: colors.content.DEFAULT,
  secondary: colors.content.DEFAULT,
  light: colors.content.inverse,
  ghost: colors.accent.text,
  destructive: colors.danger.DEFAULT,
};

const sizes: Record<Size, { container: string; icon: number }> = {
  md: { container: 'min-h-14 px-6 rounded-md', icon: 20 },
  sm: { container: 'min-h-11 px-4 rounded-md', icon: 16 },
};

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  /** Layout classes only (margins, flex, width). */
  className?: string;
}

/** Base button. Prefer PrimaryButton / SecondaryButton in screens. */
export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  disabled,
  className,
  ...rest
}: ButtonProps) {
  const isDisabled = Boolean(disabled) || loading;
  const { container, icon } = sizes[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={size === 'sm' ? 4 : undefined}
      style={({ pressed }) => ({
        opacity: isDisabled ? 0.45 : pressed ? 0.85 : 1,
        transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
      })}
      className={cn('flex-row items-center justify-center', container, containerVariants[variant], className)}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={iconColor[variant]} />
      ) : (
        <View className="flex-row items-center">
          {LeftIcon ? <LeftIcon size={icon} color={iconColor[variant]} strokeWidth={2.2} /> : null}
          <AppText
            variant={size === 'sm' ? 'bodySm' : 'body'}
            weight="bold"
            tone={labelTone[variant]}
            className={cn(LeftIcon && 'ml-2', RightIcon && 'mr-2')}>
            {label}
          </AppText>
          {RightIcon ? <RightIcon size={icon} color={iconColor[variant]} strokeWidth={2.2} /> : null}
        </View>
      )}
    </Pressable>
  );
}

export type PrimaryButtonProps = Omit<ButtonProps, 'variant'>;

/** Main call to action: filled brand red. One per screen. */
export function PrimaryButton(props: PrimaryButtonProps) {
  return <Button {...props} variant="primary" />;
}

/** Secondary action: dark surface with outline. */
export function SecondaryButton(props: PrimaryButtonProps) {
  return <Button {...props} variant="secondary" />;
}
