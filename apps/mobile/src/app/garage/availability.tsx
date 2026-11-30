import { useLocalSearchParams } from 'expo-router';

import { AvailabilityView } from '@/features/garage/components/ManageViews';
import { MissingGarageItem } from '@/features/garage/components/MissingGarageItem';
import { useGarage } from '@/features/garage/GarageProvider';
import { bookedDays } from '@/features/garage/model';

export default function AvailabilityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findBike, editBike, requests, ready } = useGarage();
  const bike = id ? findBike(id) : undefined;
  if (!bike || bike.source !== 'sample') return <MissingGarageItem ready={ready} what="Bike" />;
  const now = new Date();
  return <AvailabilityView bike={bike} booked={bookedDays(requests, bike.id, now)} now={now} onChange={(edits) => editBike(bike.id, edits)} />;
}
