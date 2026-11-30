import { useState, type ComponentProps } from 'react';
import { TextInput, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface TextFieldProps extends ComponentProps<typeof TextInput> {
  label: string;
  error?: string | null;
  hint?: string;
  /** Fixed text shown before the input, e.g. "+880". */
  prefix?: string;
  className?: string;
  inputClassName?: string;
}

export function TextField({
  label,
  error,
  hint,
  prefix,
  className,
  inputClassName,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const message = error ?? hint;

  return (
    <View className={className}>
      <AppText variant="caption" className="mb-2 font-semibold text-ink-700">
        {label}
      </AppText>
      <View
        className={cn(
          'min-h-14 flex-row items-center rounded-md border bg-ink-0 px-4',
          error ? 'border-danger-600' : focused ? 'border-primary-600' : 'border-ink-200',
        )}>
        {prefix ? (
          <AppText variant="bodyLg" className="mr-3 border-r border-ink-200 pr-3 font-semibold text-ink-900">
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={hint}
          placeholderTextColor={colors.ink[400]}
          className={cn('flex-1 py-3 text-bodyLg text-ink-950', inputClassName)}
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
      </View>
      {message ? (
        <AppText
          variant="caption"
          accessibilityLiveRegion={error ? 'polite' : undefined}
          className={cn('mt-2', error ? 'text-danger-600' : 'text-ink-500')}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}
