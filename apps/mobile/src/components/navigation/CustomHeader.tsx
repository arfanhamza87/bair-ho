import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

export interface CustomHeaderProps {
  title?: string;
  subtitle?: string;
  /** Show the back button (default: when there is a screen to go back to). */
  showBack?: boolean;
  onBack?: () => void;
  /** Right-side action, e.g. an icon button. */
  right?: ReactNode;
  className?: string;
}

/** In-screen header: round back button, title, optional right action. */
export function CustomHeader({
  title,
  subtitle,
  showBack,
  onBack,
  right,
  className,
}: CustomHeaderProps) {
  const canGoBack = showBack ?? router.canGoBack();
  const handleBack = onBack ?? (() => router.back());

  return (
    <View className={cn('mb-4 min-h-12 flex-row items-center', className)}>
      {canGoBack ? (
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          className="mr-3 h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-card">
          <ChevronLeft size={22} color={colors.content.DEFAULT} />
        </Pressable>
      ) : null}
      <View className="flex-1">
        {title ? (
          <AppText variant="section" numberOfLines={1}>
            {title}
          </AppText>
        ) : null}
        {subtitle ? (
          <AppText variant="bodySm" tone="secondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ? <View className="ml-3">{right}</View> : null}
    </View>
  );
}
