import { generateBookingReference } from '@bairho/shared';
import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, Screen } from '@/components/ui';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { SafetyAgreementView } from '@/features/booking/components/SafetyAgreementView';
import { quoteForDraft, validateDraft } from '@/features/booking/quote';
import { useHelmets } from '@/features/helmets/api';

export default function SafetyAgreementScreen() {
  const { draft, confirm } = useBookingDraft();
  const bikeQuery = useBike(draft?.bikeId);
  const settings = useRentalSettings();
  const helmets = useHelmets();

  const bike = bikeQuery.data;
  const quote =
    draft && bike && settings.data && helmets.data ? quoteForDraft(draft, bike, settings.data, helmets.data) : null;
  const valid = draft ? Object.keys(validateDraft(draft, new Date())).length === 0 : false;

  if (!draft || !quote || !valid) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Booking details missing"
          message="Please go back and complete the booking."
          actionLabel="Go back"
          onAction={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </Screen>
    );
  }

  return (
    <SafetyAgreementView
      onBack={() => router.back()}
      onAccept={() => {
        const now = new Date();
        confirm({ reference: generateBookingReference(now), createdAt: now, draft, quote, agreementAcceptedAt: now });
        router.replace('/booking/success');
      }}
    />
  );
}
