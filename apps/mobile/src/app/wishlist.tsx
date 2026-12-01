import { Heart } from 'lucide-react-native';
import { View } from 'react-native';

import { BikeCard } from '@/components/bike';
import { CustomHeader } from '@/components/navigation';
import { EmptyState, ErrorState, LoadingSkeleton, Screen } from '@/components/ui';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, openExplore } from '@/features/bikes/navigation';
import { useWishlist } from '@/features/wishlist/WishlistProvider';
import { combineQueries } from '@/lib/query-state';

export default function WishlistScreen() {
  const wishlist = useWishlist();
  const bikes = useBikes();
  const catalog = useCatalog();
  const saved = (bikes.data ?? []).filter((bike) => wishlist.has(bike.id));
  const queries = combineQueries(bikes, catalog);
  const categoryLabel = (id: string) => catalog.data?.categories.find((item) => item.id === id)?.label ?? id;

  return (
    <Screen>
      <CustomHeader title="Wishlist" subtitle={saved.length ? `${saved.length} saved` : undefined} showBack />
      {queries.error ? (
        <ErrorState title="Couldn't load your saved bikes" onRetry={queries.retry} />
      ) : queries.loading ? (
        <View className="gap-3">
          {[0, 1, 2].map((key) => (
            <LoadingSkeleton key={key} height={120} radius={16} />
          ))}
        </View>
      ) : saved.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved bikes"
          message="Tap the heart on any bike to keep it here for later."
          actionLabel="Explore bikes"
          onAction={() => openExplore()}
        />
      ) : (
        <View className="gap-3">
          {saved.map((bike) => (
            <BikeCard
              key={bike.id}
              bike={bike}
              variant="list"
              categoryLabel={categoryLabel(bike.model.category)}
              onPress={() => openBike(bike.id)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
