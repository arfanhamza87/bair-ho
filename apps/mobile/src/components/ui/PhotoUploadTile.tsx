import { Image } from 'expo-image';
import { BadgeCheck, Camera, ImagePlus, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';
import { Button } from './Button';

export interface PhotoUploadTileProps {
  label: string;
  /** Local URI once a photo is added. */
  uri: string | null;
  onTakePhoto: () => void;
  onChooseFromGallery: () => void;
  /** Opens the full preview (retake / replace / remove). */
  onPreview: () => void;
  icon: LucideIcon;
  aspectRatio?: number;
  /** Compact tile for grids: icon buttons instead of labelled ones. */
  compact?: boolean;
  className?: string;
}

/** Photo slot: empty state with camera / gallery buttons, or the photo with a tap-to-preview badge. */
export function PhotoUploadTile({
  label,
  uri,
  onTakePhoto,
  onChooseFromGallery,
  onPreview,
  icon: Icon,
  aspectRatio = 4 / 3,
  compact = false,
  className,
}: PhotoUploadTileProps) {
  return (
    <View className={className}>
      <AppText variant="caption" weight="semibold" tone="secondary" className="mb-1.5" numberOfLines={1}>
        {label}
      </AppText>
      {uri ? (
        <Pressable
          onPress={onPreview}
          accessibilityRole="imagebutton"
          accessibilityLabel={`${label} photo added. Open preview`}
          className="overflow-hidden rounded-md border border-success/50"
          style={{ aspectRatio }}>
          <Image source={{ uri }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
          <View className="absolute bottom-1.5 right-1.5 h-7 w-7 items-center justify-center rounded-full bg-surface/90">
            <BadgeCheck size={16} color={colors.success.DEFAULT} />
          </View>
        </Pressable>
      ) : (
        <View
          className="items-center justify-center rounded-md border border-dashed border-line-strong bg-surface-card p-2"
          style={{ aspectRatio }}>
          <Icon size={compact ? 22 : 30} color={colors.content.muted} />
          {compact ? (
            <View className="mt-2 flex-row" style={{ gap: 8 }}>
              <Pressable
                onPress={onTakePhoto}
                accessibilityRole="button"
                accessibilityLabel={`Take photo: ${label}`}
                hitSlop={4}
                className="h-10 w-10 items-center justify-center rounded-full bg-accent-strong">
                <Camera size={18} color={colors.content.DEFAULT} />
              </Pressable>
              <Pressable
                onPress={onChooseFromGallery}
                accessibilityRole="button"
                accessibilityLabel={`Choose from gallery: ${label}`}
                hitSlop={4}
                className="h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface-elevated">
                <ImagePlus size={18} color={colors.content.DEFAULT} />
              </Pressable>
            </View>
          ) : (
            <View className={cn('mt-3 w-full flex-row')} style={{ gap: 8 }}>
              <Button size="sm" label="Take photo" leftIcon={Camera} onPress={onTakePhoto} accessibilityLabel={`Take photo: ${label}`} className="flex-1" />
              <Button size="sm" variant="secondary" label="Gallery" leftIcon={ImagePlus} onPress={onChooseFromGallery} accessibilityLabel={`Choose from gallery: ${label}`} className="flex-1" />
            </View>
          )}
        </View>
      )}
    </View>
  );
}
