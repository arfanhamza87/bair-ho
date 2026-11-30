import { router, useLocalSearchParams } from 'expo-router';

import { useRentalSettings } from '@/features/bikes/hooks';
import { MissingGarageItem } from '@/features/garage/components/MissingGarageItem';
import { RequestDetailView } from '@/features/garage/components/RequestDetailView';
import { useGarage } from '@/features/garage/GarageProvider';
import { acceptBlocker, statusOf } from '@/features/garage/model';

export default function RequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findRequest, findBike, requests, decide, ready } = useGarage();
  const settings = useRentalSettings();
  const request = id ? findRequest(id) : undefined;
  if (!request) return <MissingGarageItem ready={ready} what="Request" />;

  const now = new Date();
  const bike = findBike(request.bikeId);
  return (
    <RequestDetailView
      request={request}
      bike={bike}
      status={statusOf(request, now)}
      now={now}
      commissionRate={settings.data?.commissionRate ?? 0.3}
      acceptBlocker={acceptBlocker(request, requests, bike, now)}
      onAccept={() => decide(request.id, 'accepted')}
      onReject={(reason) => decide(request.id, 'rejected', reason)}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/list-bike'))}
    />
  );
}
