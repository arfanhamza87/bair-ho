import type { LucideIcon } from 'lucide-react-native';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { TextInput, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface CustomInputProps extends ComponentProps<typeof TextInput> {
  label: string;
  error?: string | null;
  hint?: string;
  /** Fixed text shown before the input, e.g. "+880". */
  prefix?: string;
  leftIcon?: LucideIcon;
  /** Element at the right edge, e.g. a show-password toggle. */
  right?: ReactNode;
  /** Layout classes for the wrapper (margins). */
  className?: string;
  /** Extra classes for the TextInput itself (e.g. centred OTP text). */
  inputClassName?: string;
}

export function CustomInput({
  label,
  error,
  hint,
  prefix,
  leftIcon: LeftIcon,
  right,
  className,
  inputClassName,
  onFocus,
  onBlur,
  editable = true,
  ...inputProps
}: CustomInputProps) {
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;
  const borderClass = error ? 'border-danger' : focused ? 'border-accent' : 'border-line-strong';

  return (
    <View className={className}>
      <AppText variant="bodySm" weight="semibold" tone="secondary" className="mb-2">
        {label}
      </AppText>
      <View
        className={cn(
          'min-h-14 flex-row items-center rounded-md border bg-surface-card px-4',
          borderClass,
          !editable && 'opacity-60',
        )}>
        {LeftIcon ? (
          <LeftIcon
            size={20}
            color={focused ? colors.accent.DEFAULT : colors.content.muted}
            style={{ marginRight: 12 }}
          />
        ) : null}
        {prefix ? (
          <View className="mr-3 border-r border-line-strong pr-3">
            <AppText variant="bodyLg" weight="semibold">
              {prefix}
            </AppText>
          </View>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={hint}
          editable={editable}
          placeholderTextColor={colors.content.muted}
          selectionColor={colors.accent.DEFAULT}
          cursorColor={colors.accent.DEFAULT}
          className={cn('flex-1 py-3 font-jakarta-medium text-bodyLg text-content', inputClassName)}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {right}
      </View>
      {message ? (
        <AppText
          variant="caption"
          tone={error ? 'danger' : 'secondary'}
          accessibilityLiveRegion={error ? 'polite' : undefined}
          className="mt-2">
          {message}
        </AppText>
      ) : null}
    </View>
  );
}
