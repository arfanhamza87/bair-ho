import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/utils/cn';

export interface ScreenProps {
  children: ReactNode;
  /** Scrollable content (default) or a fixed, full-height layout. */
  scroll?: boolean;
  className?: string;
}

/** Standard screen wrapper: safe-area aware, consistent background and side padding. */
export function Screen({ children, scroll = true, className }: ScreenProps) {
  const content = <View className={cn('flex-1 px-5 pt-4', className)}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-ink-50">
      {scroll ? (
        <ScrollView contentContainerClassName="flex-grow pb-8" keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
