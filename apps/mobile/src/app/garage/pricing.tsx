import { router, useLocalSearchParams } from 'expo-router';

import { useRentalSettings } from '@/features/bikes/hooks';
import { PricingEditView } from '@/features/garage/components/ManageViews';
import { MissingGarageItem } from '@/features/garage/components/MissingGarageItem';
import { useGarage } from '@/features/garage/GarageProvider';

export default function PricingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findBike, editBike, ready } = useGarage();
  const settings = useRentalSettings();
  const bike = id ? findBike(id) : undefined;
  if (!bike || bike.source !== 'sample') return <MissingGarageItem ready={ready} what="Bike" />;
  return (
    <PricingEditView
      bike={bike}
      commissionRate={settings.data?.commissionRate ?? 0.3}
      onSave={(pricing) => {
        editBike(bike.id, { pricing });
        router.back();
      }}
    />
  );
}
