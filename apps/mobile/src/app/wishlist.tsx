import { Heart } from 'lucide-react-native';
import { View } from 'react-native';

import { BikeCard } from '@/components/bike';
import { CustomHeader } from '@/components/navigation';
import { EmptyState, Screen } from '@/components/ui';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, openExplore } from '@/features/bikes/navigation';
import { useWishlist } from '@/features/wishlist/WishlistProvider';

export default function WishlistScreen() {
  const wishlist = useWishlist();
  const bikes = useBikes();
  const catalog = useCatalog();
  const saved = (bikes.data ?? []).filter((bike) => wishlist.has(bike.id));
  const categoryLabel = (id: string) => catalog.data?.categories.find((item) => item.id === id)?.label ?? id;

  return (
    <Screen>
      <CustomHeader title="Wishlist" subtitle={saved.length ? `${saved.length} saved` : undefined} showBack />
      {saved.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved bikes"
          message="Tap the heart on any bike to keep it here for later."
          actionLabel={bikes.isPending ? undefined : 'Explore bikes'}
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
