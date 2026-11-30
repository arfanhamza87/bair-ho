import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, CircleAlert } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, LoadingSkeleton } from '@/components/ui';
import { BikeDetailView } from '@/features/bikes/components/BikeDetailView';
import { useBike, useBikeReviews, useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { useHelmets } from '@/features/helmets/api';
import { cheapestHelmetPrice } from '@/features/helmets/selection';
import { useWishlist } from '@/features/wishlist/WishlistProvider';
import { colors } from '@/theme';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function BikeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bikeQuery = useBike(id);
  const reviewsQuery = useBikeReviews(id);
  const catalog = useCatalog();
  const settings = useRentalSettings();
  const wishlist = useWishlist();
  const helmets = useHelmets();

  const backButton = (
    <Pressable
      onPress={goBack}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={8}
      className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-card">
      <ChevronLeft size={22} color={colors.content.DEFAULT} />
    </Pressable>
  );

  if (bikeQuery.isPending) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-surface px-5">
        <View className="py-2">{backButton}</View>
        <LoadingSkeleton aspectRatio={4 / 3} radius={16} />
        <LoadingSkeleton width="70%" height={28} style={{ marginTop: 20 }} />
        <LoadingSkeleton width="45%" height={16} style={{ marginTop: 12 }} />
        <LoadingSkeleton height={96} radius={12} style={{ marginTop: 24 }} />
      </SafeAreaView>
    );
  }

  const bike = bikeQuery.data;
  if (!bike) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-surface px-5">
        <View className="py-2">{backButton}</View>
        <EmptyState
          icon={CircleAlert}
          title="Bike not found"
          message="This listing may have been removed."
          actionLabel="Back to home"
          onAction={() => router.replace('/')}
        />
      </SafeAreaView>
    );
  }

  const categoryLabel =
    catalog.data?.categories.find((item) => item.id === bike.model.category)?.label ??
    bike.model.category;

  return (
    <BikeDetailView
      bike={bike}
      categoryLabel={categoryLabel}
      reviews={reviewsQuery.data ?? []}
      settings={settings.data}
      helmetFromPrice={cheapestHelmetPrice(helmets.data ?? [])}
      isWishlisted={wishlist.has(bike.id)}
      onToggleWishlist={() => wishlist.toggle(bike.id)}
      onBack={goBack}
    />
  );
}
