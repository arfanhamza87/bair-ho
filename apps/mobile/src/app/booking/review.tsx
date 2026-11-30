import { generateBookingReference, validateBooking } from '@bairho/shared';
import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, Screen } from '@/components/ui';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { BookingReviewView } from '@/features/booking/components/BookingReviewView';
import { quoteForDraft } from '@/features/booking/quote';

export default function BookingReviewScreen() {
  const { draft, confirm } = useBookingDraft();
  const bikeQuery = useBike(draft?.bikeId);
  const settings = useRentalSettings();

  const bike = bikeQuery.data;
  const quote = draft && bike && settings.data ? quoteForDraft(draft, bike, settings.data) : null;
  const valid = draft ? Object.keys(validateBooking(draft, new Date())).length === 0 : false;

  if (!draft || !bike || !settings.data || !quote || !valid || !draft.period || !draft.pickupAt || !draft.returnAt) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Booking details missing"
          message="Please go back and complete the booking form."
          actionLabel="Go back"
          onAction={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </Screen>
    );
  }

  return (
    <BookingReviewView
      bike={bike}
      settings={settings.data}
      draft={{ ...draft, period: draft.period, pickupAt: draft.pickupAt, returnAt: draft.returnAt }}
      quote={quote}
      onEdit={() => router.back()}
      onConfirm={() => {
        const createdAt = new Date();
        confirm({ reference: generateBookingReference(createdAt), createdAt, draft, quote });
        router.replace('/booking/success');
      }}
    />
  );
}
