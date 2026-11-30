import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

import { screenPadding } from '@/theme';

/** Edge-to-edge horizontal row that lines up with the screen's side padding. */
export function HorizontalList({ children, gap = 12 }: { children: ReactNode; gap?: number }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      contentContainerStyle={{ gap, paddingHorizontal: screenPadding }}>
      {children}
    </ScrollView>
  );
}
