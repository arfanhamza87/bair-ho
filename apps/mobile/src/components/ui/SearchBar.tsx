import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useState, type ComponentProps } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface SearchBarProps
  extends Omit<ComponentProps<typeof TextInput>, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  /** Shows the filter button when provided. */
  onFilterPress?: () => void;
  /** Number of active filters, shown as a badge on the filter button. */
  activeFilterCount?: number;
  className?: string;
}

export function SearchBar({
  value,
  onChangeText,
  onFilterPress,
  activeFilterCount = 0,
  placeholder = 'Search bikes, brands or areas',
  className,
  onFocus,
  onBlur,
  ...inputProps
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View className={cn('flex-row items-center', className)}>
      <View
        accessibilityRole="search"
        className={cn(
          'h-14 flex-1 flex-row items-center rounded-md border bg-surface-card px-4',
          focused ? 'border-accent' : 'border-line',
        )}>
        <Search size={20} color={focused ? colors.accent.DEFAULT : colors.content.muted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.content.muted}
          selectionColor={colors.accent.DEFAULT}
          cursorColor={colors.accent.DEFAULT}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={placeholder}
          className="ml-3 flex-1 py-3 font-jakarta-medium text-body text-content"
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
        {value ? (
          <Pressable
            onPress={() => onChangeText('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={12}
            className="ml-2 h-6 w-6 items-center justify-center rounded-full bg-surface-elevated">
            <X size={14} color={colors.content.secondary} />
          </Pressable>
        ) : null}
      </View>

      {onFilterPress ? (
        <Pressable
          onPress={onFilterPress}
          accessibilityRole="button"
          accessibilityLabel={
            activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'
          }
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          className="ml-3 h-14 w-14 items-center justify-center rounded-md bg-accent-strong">
          <SlidersHorizontal size={20} color={colors.content.DEFAULT} />
          {activeFilterCount > 0 ? (
            <View className="absolute -right-1.5 -top-1.5 h-5 min-w-5 items-center justify-center rounded-full border-2 border-surface bg-light px-1">
              <AppText variant="overline" tone="inverse">
                {activeFilterCount}
              </AppText>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}
