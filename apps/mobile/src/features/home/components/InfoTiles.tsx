import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

export interface InfoItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** 2-column grid of feature tiles ("Why choose BairHo?"). */
export function FeatureGrid({ items }: { items: readonly InfoItem[] }) {
  return (
    <View className="flex-row flex-wrap justify-between" style={{ rowGap: 12 }}>
      {items.map(({ icon: Icon, title, description }) => (
        <View key={title} className="w-[48.5%] rounded-lg border border-line bg-surface-card p-4">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-accent-soft">
            <Icon size={20} color={colors.accent.DEFAULT} />
          </View>
          <AppText variant="cardTitle" className="mt-3">
            {title}
          </AppText>
          <AppText variant="caption" className="mt-1">
            {description}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** Vertical checklist card ("Safety and trust"). */
export function TrustList({ items }: { items: readonly InfoItem[] }) {
  return (
    <View className="rounded-lg border border-line bg-surface-card px-4">
      {items.map(({ icon: Icon, title, description }, index) => (
        <View
          key={title}
          className={`flex-row items-start py-4 ${index > 0 ? 'border-t border-line' : ''}`}>
          <View className="h-10 w-10 items-center justify-center rounded-full bg-success-soft">
            <Icon size={20} color={colors.success.DEFAULT} />
          </View>
          <View className="ml-3 flex-1">
            <AppText variant="cardTitle">{title}</AppText>
            <AppText variant="bodySm" tone="secondary" className="mt-0.5">
              {description}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}
