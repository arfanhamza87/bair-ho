import { Camera } from 'lucide-react-native';
import { Linking, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import type { BikePhoto } from '@/types/bike';

/** Attribution required by the photo's licence (author, licence, source). */
export function PhotoCredit({ photo, className }: { photo: BikePhoto; className?: string }) {
  return (
    <View className={className}>
      <Pressable
        onPress={() => Linking.openURL(photo.sourceUrl)}
        accessibilityRole="link"
        accessibilityLabel={`Photo by ${photo.author}, ${photo.license}, via Wikimedia Commons. Opens the photo page.`}
        hitSlop={8}
        className="flex-row items-center self-start">
        <Camera size={12} color={colors.content.muted} />
        <AppText variant="caption" tone="muted" className="ml-1.5">
          Photo: {photo.author} · {photo.license} · Wikimedia Commons
        </AppText>
      </Pressable>
      {photo.note ? (
        <AppText variant="caption" tone="muted" className="mt-0.5">
          {photo.note}
        </AppText>
      ) : null}
    </View>
  );
}
