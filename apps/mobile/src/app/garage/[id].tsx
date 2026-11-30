import { router, useLocalSearchParams } from 'expo-router';

import { ManageBikeView } from '@/features/garage/components/ManageViews';
import { MissingGarageItem } from '@/features/garage/components/MissingGarageItem';
import { useGarage } from '@/features/garage/GarageProvider';
import { statusOf } from '@/features/garage/model';

export default function ManageBikeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findBike, requests, editBike, ready } = useGarage();
  const bike = id ? findBike(id) : undefined;
  if (!bike) return <MissingGarageItem ready={ready} what="Bike" />;

  const now = new Date();
  const upcoming = requests
    .filter((request) => request.bikeId === bike.id)
    .map((request) => ({ request, status: statusOf(request, now) }))
    .filter((item): item is { request: typeof item.request; status: 'accepted' | 'active' } => item.status === 'accepted' || item.status === 'active')
    .sort((a, b) => a.request.pickupAt.getTime() - b.request.pickupAt.getTime());

  return (
    <ManageBikeView
      bike={bike}
      upcoming={upcoming}
      onViewListing={() => router.push({ pathname: '/bike/[id]', params: { id: bike.id } })}
      onEdit={() => router.push({ pathname: '/garage/edit', params: { id: bike.id } })}
      onPricing={() => router.push({ pathname: '/garage/pricing', params: { id: bike.id } })}
      onAvailability={() => router.push({ pathname: '/garage/availability', params: { id: bike.id } })}
      onTogglePause={(paused) => editBike(bike.id, { paused })}
      onOpenRequest={(requestId) => router.push({ pathname: '/garage/request', params: { id: requestId } })}
    />
  );
}
