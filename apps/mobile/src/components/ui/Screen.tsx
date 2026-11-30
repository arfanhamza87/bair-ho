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
  /** Remove the standard side padding (e.g. for edge-to-edge carousels). */
  noPadding?: boolean;
  className?: string;
}

/** Standard screen wrapper: safe-area aware, keyboard aware, consistent background and padding. */
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  noPadding = false,
  className,
}: ScreenProps) {
  const content = (
    <View className={cn('flex-1 pt-4', !noPadding && 'px-5', className)}>{children}</View>
  );
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-surface">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerClassName="flex-grow pb-8"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
