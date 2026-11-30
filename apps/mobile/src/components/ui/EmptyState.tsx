import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { colors } from '@/theme';

import { AppText } from './AppText';
import { PrimaryButton } from './Button';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Friendly placeholder for empty lists, errors and gated screens. */
export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-6 py-12">
      <View className="mb-6 h-20 w-20 items-center justify-center rounded-full border border-line bg-surface-card">
        <Icon size={34} color={colors.accent.DEFAULT} strokeWidth={1.8} />
      </View>
      <AppText variant="section" className="mb-2 text-center">
        {title}
      </AppText>
      <AppText tone="secondary" className="mb-8 max-w-xs text-center">
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} className="self-stretch" />
      ) : null}
    </View>
  );
}
