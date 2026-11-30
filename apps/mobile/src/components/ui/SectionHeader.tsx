import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel = 'See all',
  onAction,
  className,
}: SectionHeaderProps) {
  return (
    <View className={cn('mb-4 flex-row items-end justify-between', className)}>
      <View className="flex-1 pr-4">
        <AppText variant="section">{title}</AppText>
        {subtitle ? (
          <AppText variant="bodySm" tone="secondary" className="mt-1">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${title}`}
          hitSlop={10}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          className="flex-row items-center">
          <AppText variant="bodySm" weight="semibold" tone="accent">
            {actionLabel}
          </AppText>
          <ChevronRight size={16} color={colors.accent.text} />
        </Pressable>
      ) : null}
    </View>
  );
}
