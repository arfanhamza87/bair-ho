import { COMMISSION_RATE } from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';

import { ErrorScreen, LoadingScreen } from '@/components/ui';
import { useRentalSettings } from '@/features/bikes/hooks';
import { PricingEditView } from '@/features/garage/components/ManageViews';
import { MissingGarageItem } from '@/features/garage/components/MissingGarageItem';
import { useGarage } from '@/features/garage/GarageProvider';

export default function PricingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findBike, editBike, ready } = useGarage();
  const settings = useRentalSettings();
  if (settings.isError) return <ErrorScreen onRetry={() => settings.refetch()} />;
  if (settings.isLoading) return <LoadingScreen />;
  const bike = id ? findBike(id) : undefined;
  if (!bike || bike.source !== 'sample') return <MissingGarageItem ready={ready} what="Bike" />;
  return (
    <PricingEditView
      bike={bike}
      commissionRate={settings.data?.commissionRate ?? COMMISSION_RATE}
      onSave={(pricing) => {
        editBike(bike.id, { pricing });
        router.back();
      }}
    />
  );
}
