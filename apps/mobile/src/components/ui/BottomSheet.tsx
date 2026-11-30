import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from './AppText';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Fixed area under the scrolling content (e.g. Apply / Reset buttons). */
  footer?: ReactNode;
}

/** Slide-up panel for pickers (area, sort). Tap the backdrop or back button to close. */
export function BottomSheet({ visible, onClose, title, subtitle, children, footer }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-overlay"
        />
        <View
          accessibilityViewIsModal
          className="max-h-[88%] rounded-t-xl border-t border-line bg-surface-secondary"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
          <View className="items-center pt-3">
            <View className="h-1 w-10 rounded-full bg-line-strong" />
          </View>
          <View className="px-5 pb-3 pt-4">
            <AppText variant="section">{title}</AppText>
            {subtitle ? (
              <AppText variant="bodySm" tone="secondary" className="mt-1">
                {subtitle}
              </AppText>
            ) : null}
          </View>
          <ScrollView className="px-5" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer ? <View className="border-t border-line px-5 pt-3">{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}
