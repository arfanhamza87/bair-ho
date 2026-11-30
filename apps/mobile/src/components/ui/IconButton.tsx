import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

export interface IconButtonProps {
  icon?: LucideIcon;
  /** Custom content instead of an icon (e.g. an avatar initial). */
  children?: ReactNode;
  /** Required: icon-only buttons need a spoken label. */
  accessibilityLabel: string;
  onPress?: () => void;
  /** Small red dot, e.g. unread notifications. */
  showDot?: boolean;
  variant?: 'surface' | 'accent';
  className?: string;
}

/** Round 44px icon button (header actions, avatar). */
export function IconButton({
  icon: Icon,
  children,
  accessibilityLabel,
  onPress,
  showDot = false,
  variant = 'surface',
  className,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full',
        variant === 'accent' ? 'bg-accent-strong' : 'border border-line bg-surface-card',
        className,
      )}>
      {Icon ? <Icon size={20} color={colors.content.DEFAULT} /> : children}
      {showDot ? (
        <View className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-surface-card bg-accent" />
      ) : null}
    </Pressable>
  );
}
