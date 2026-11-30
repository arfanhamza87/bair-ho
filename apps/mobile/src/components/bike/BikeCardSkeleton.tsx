import { View } from 'react-native';

import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { radii } from '@/theme';
import { cn } from '@/utils/cn';

/** Loading placeholder matching BikeCard's featured layout. */
export function BikeCardSkeleton({ className }: { className?: string }) {
  return (
    <View
      accessible
      accessibilityLabel="Loading bike"
      className={cn('overflow-hidden rounded-lg border border-line bg-surface-card', className)}>
      <LoadingSkeleton aspectRatio={16 / 10} radius={0} />
      <View className="p-4">
        <LoadingSkeleton width="60%" height={18} />
        <LoadingSkeleton width="40%" height={12} style={{ marginTop: 10 }} />
        <LoadingSkeleton width="50%" height={12} style={{ marginTop: 10 }} />
        <View className="mt-4 flex-row items-center justify-between border-t border-line pt-4">
          <LoadingSkeleton width={96} height={20} />
          <LoadingSkeleton width={120} height={28} radius={radii.full} />
        </View>
      </View>
    </View>
  );
}
