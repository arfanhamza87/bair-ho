import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface OtpInputProps {
  value: string;
  onChangeText: (digits: string) => void;
  /** Called once all digits are entered (typed, pasted or auto-filled from SMS). */
  onComplete?: (digits: string) => void;
  length?: number;
  error?: string | null;
  editable?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/**
 * One-time-code input shown as separate boxes. A single hidden TextInput does the
 * typing, so SMS auto-fill (iOS oneTimeCode / Android sms-otp) and paste work.
 */
export function OtpInput({
  value,
  onChangeText,
  onComplete,
  length = 6,
  error,
  editable = true,
  autoFocus = false,
  className,
}: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  function handleChange(text: string) {
    const digits = text.replace(/\D/g, '').slice(0, length);
    onChangeText(digits);
    if (digits.length === length) onComplete?.(digits);
  }

  return (
    <View className={className}>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        disabled={!editable}
        accessible={false}
        className="flex-row justify-between">
        {Array.from({ length }, (_, index) => {
          const digit = value[index] ?? '';
          const isActive = focused && editable && index === Math.min(value.length, length - 1);
          return (
            <View
              key={index}
              className={cn(
                'mx-1 h-16 flex-1 items-center justify-center rounded-md border-2 bg-surface-card',
                error
                  ? 'border-danger'
                  : isActive
                    ? 'border-accent'
                    : digit
                      ? 'border-line-strong'
                      : 'border-line',
                !editable && 'opacity-60',
              )}>
              <AppText variant="heading">{digit}</AppText>
            </View>
          );
        })}
        <TextInput
          ref={inputRef}
          testID="otp-input"
          value={value}
          onChangeText={handleChange}
          editable={editable}
          autoFocus={autoFocus}
          maxLength={length}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          caretHidden
          accessibilityLabel={`Verification code, ${value.length} of ${length} digits entered`}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011 }}
        />
      </Pressable>
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" className="mt-3">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
