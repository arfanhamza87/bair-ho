import { Image } from 'expo-image';
import { Motorbike } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

export interface BikeImageProps {
  uri?: string;
  /** Describes the photo for screen readers, e.g. "Yamaha R15 V4". */
  label: string;
  /** Width / height ratio. */
  aspectRatio?: number;
  /** Hide the "Photo coming soon" caption (small thumbnails). */
  compact?: boolean;
  /** Rounding/size classes for the frame. */
  className?: string;
}

/**
 * Bike photo with a branded placeholder when there is no photo or it fails to load.
 * expo-image caches photos on disk and fades them in.
 */
export function BikeImage({
  uri,
  label,
  aspectRatio = 16 / 10,
  compact = false,
  className,
}: BikeImageProps) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(uri) && !failed;

  return (
    <View className={cn('overflow-hidden bg-surface-elevated', className)} style={{ aspectRatio }}>
      {showPhoto ? (
        <Image
          source={{ uri }}
          accessibilityLabel={`Photo of ${label}`}
          contentFit="cover"
          transition={250}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
          style={{ width: '100%', height: '100%' }}
        />
      ) : (
        <View
          accessible
          accessibilityLabel={`${label}, no photo yet`}
          className="flex-1 items-center justify-center">
          <Motorbike
            size={compact ? 30 : 48}
            color={colors.content.muted}
            strokeWidth={1.4}
          />
          {compact ? null : (
            <AppText variant="overline" tone="muted" className="mt-2">
              Photo coming soon
            </AppText>
          )}
        </View>
      )}
    </View>
  );
}
