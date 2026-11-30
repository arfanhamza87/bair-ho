import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

/** Selectable card row (single choice). */
export function ChoiceRow({
  title,
  subtitle,
  selected,
  onPress,
  left,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  left?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className={cn(
        'min-h-14 flex-row items-center rounded-lg border px-4 py-3',
        selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
      )}>
      {left ? <View className="mr-3">{left}</View> : null}
      <View className="flex-1">
        <AppText variant="cardTitle">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" className="mt-0.5">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View
        className={cn(
          'h-6 w-6 items-center justify-center rounded-full border',
          selected ? 'border-accent bg-accent-strong' : 'border-line-strong',
        )}>
        {selected ? <Check size={14} color={colors.content.DEFAULT} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" className="mt-2">
      {message}
    </AppText>
  );
}

export function FieldLabel({ children, className }: { children: string; className?: string }) {
  return (
    <AppText variant="bodySm" weight="semibold" tone="secondary" className={cn('mb-2', className)}>
      {children}
    </AppText>
  );
}

/** Wrapping row of chips. */
export function ChipWrap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <View className={cn('flex-row flex-wrap', className)} style={{ gap: 8 }}>
      {children}
    </View>
  );
}
