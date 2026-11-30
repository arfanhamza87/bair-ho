import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { cn } from '@/utils/cn';

export interface ScreenProps {
  children: ReactNode;
  /** Scrollable content (default) or a fixed, full-height layout. */
  scroll?: boolean;
  /** Safe-area edges to pad. Tab screens use ['top']; modal/stack screens may add 'bottom'. */
  edges?: Edge[];
  className?: string;
}

/** Standard screen wrapper: safe-area aware, keyboard aware, consistent background and padding. */
export function Screen({ children, scroll = true, edges = ['top'], className }: ScreenProps) {
  const content = <View className={cn('flex-1 px-5 pt-4', className)}>{children}</View>;
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-ink-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerClassName="flex-grow pb-8"
            keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
