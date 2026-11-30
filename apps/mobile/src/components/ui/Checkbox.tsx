import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label. A string, or AppText children for mixed styling. */
  label: ReactNode;
  /** Plain-text label for screen readers when `label` is not a string. */
  accessibilityLabel?: string;
  error?: string | null;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  accessibilityLabel,
  error,
  disabled = false,
  className,
}: CheckboxProps) {
  return (
    <View className={className}>
      <Pressable
        onPress={() => onChange(!checked)}
        disabled={disabled}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled }}
        accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
        hitSlop={8}
        style={({ pressed }) => ({ opacity: disabled ? 0.5 : pressed ? 0.8 : 1 })}
        className="min-h-11 flex-row items-center">
        <View
          className={cn(
            'h-6 w-6 items-center justify-center rounded-sm border-2',
            checked
              ? 'border-accent-strong bg-accent-strong'
              : error
                ? 'border-danger bg-surface-card'
                : 'border-line-strong bg-surface-card',
          )}>
          {checked ? <Check size={16} color={colors.content.DEFAULT} strokeWidth={3} /> : null}
        </View>
        <View className="ml-3 flex-1">
          {typeof label === 'string' ? (
            <AppText variant="bodySm" tone="secondary">
              {label}
            </AppText>
          ) : (
            label
          )}
        </View>
      </Pressable>
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" className="ml-9 mt-1">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
