import { Image } from 'expo-image';
import { Expand, X } from 'lucide-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import type { BikePhoto } from '@/types/bike';

import { BikeImage } from './BikeImage';
import { PhotoCredit } from './PhotoCredit';

export interface ImageGalleryProps {
  photos: readonly BikePhoto[];
  /** Bike name, for screen readers. */
  label: string;
  aspectRatio?: number;
  onIndexChange?: (index: number) => void;
}

function Counter({ index, total }: { index: number; total: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Photo ${index + 1} of ${total}`}
      className="rounded-full bg-surface/80 px-3 py-1">
      <AppText variant="caption" weight="bold" tone="primary">
        {index + 1} / {total}
      </AppText>
    </View>
  );
}

const pageFrom = (event: NativeSyntheticEvent<NativeScrollEvent>, width: number) =>
  Math.round(event.nativeEvent.contentOffset.x / width);

/** Full-screen, swipeable photo viewer. */
function FullScreenViewer({
  photos,
  label,
  initialIndex,
  onClose,
}: {
  photos: readonly BikePhoto[];
  label: string;
  initialIndex: number;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);
  const current = photos[index];

  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 bg-black" accessibilityViewIsModal>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: initialIndex * width, y: 0 }}
          onMomentumScrollEnd={(event) => setIndex(pageFrom(event, width))}>
          {photos.map((photo, photoIndex) => (
            <View key={photo.url} style={{ width, height }} className="items-center justify-center">
              <Image
                source={{ uri: photo.url }}
                accessibilityLabel={`${label}, photo ${photoIndex + 1} of ${photos.length}`}
                contentFit="contain"
                style={{ width, height: height * 0.75 }}
              />
            </View>
          ))}
        </ScrollView>

        <View
          className="absolute left-0 right-0 flex-row items-center justify-between px-5"
          style={{ top: insets.top + 8 }}>
          <Counter index={index} total={photos.length} />
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close photo viewer"
            hitSlop={8}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface/80">
            <X size={22} color={colors.content.DEFAULT} />
          </Pressable>
        </View>

        {current ? (
          <View className="absolute left-0 right-0 px-5" style={{ bottom: insets.bottom + 16 }}>
            <PhotoCredit photo={current} />
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

/**
 * Swipeable bike photo gallery with a counter; tap a photo to open it full screen.
 * With no photos it shows the branded placeholder.
 */
export function ImageGallery({ photos, label, aspectRatio = 4 / 3, onIndexChange }: ImageGalleryProps) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  if (photos.length === 0) {
    return <BikeImage label={label} aspectRatio={aspectRatio} />;
  }

  function changeIndex(next: number) {
    setIndex(next);
    onIndexChange?.(next);
  }

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => changeIndex(pageFrom(event, width))}
        accessibilityLabel={`${label} photo gallery, ${photos.length} photos`}>
        {photos.map((photo, photoIndex) => (
          <Pressable
            key={photo.url}
            onPress={() => {
              changeIndex(photoIndex);
              setViewerOpen(true);
            }}
            accessibilityRole="imagebutton"
            accessibilityLabel={`${label}, photo ${photoIndex + 1} of ${photos.length}. Opens full screen`}
            style={{ width, aspectRatio }}
            className="bg-surface-elevated">
            <Image
              source={{ uri: photo.url }}
              contentFit="cover"
              transition={250}
              cachePolicy="memory-disk"
              style={{ width: '100%', height: '100%' }}
            />
          </Pressable>
        ))}
      </ScrollView>

      <View className="absolute bottom-3 right-5 flex-row items-center" pointerEvents="box-none">
        {photos.length > 1 ? <Counter index={index} total={photos.length} /> : null}
        <Pressable
          onPress={() => setViewerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="View photos full screen"
          hitSlop={8}
          className="ml-2 h-8 w-8 items-center justify-center rounded-full bg-surface/80">
          <Expand size={15} color={colors.content.DEFAULT} />
        </Pressable>
      </View>

      {viewerOpen ? (
        <FullScreenViewer
          photos={photos}
          label={label}
          initialIndex={index}
          onClose={() => setViewerOpen(false)}
        />
      ) : null}
    </View>
  );
}
