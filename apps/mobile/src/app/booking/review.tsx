import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { BookingReviewView } from '@/features/booking/components/BookingReviewView';
import { quoteForDraft, validateDraft } from '@/features/booking/quote';
import { useHelmets } from '@/features/helmets/api';
import { describeSelections } from '@/features/helmets/selection';
import { displayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';
import { combineQueries } from '@/lib/query-state';

export default function BookingReviewScreen() {
  const { draft } = useBookingDraft();
  const bikeQuery = useBike(draft?.bikeId);
  const settings = useRentalSettings();
  const helmets = useHelmets();
  const verification = useVerification();

  const queries = combineQueries(bikeQuery, settings, helmets);
  if (queries.error) return <ErrorScreen onRetry={queries.retry} />;
  if (queries.loading) return <LoadingScreen />;

  const bike = bikeQuery.data;
  const quote =
    draft && bike && settings.data && helmets.data ? quoteForDraft(draft, bike, settings.data, helmets.data) : null;
  const valid = draft ? Object.keys(validateDraft(draft, new Date())).length === 0 : false;

  if (!draft || !bike || !settings.data || !helmets.data || !quote || !valid || !draft.period || !draft.pickupAt || !draft.returnAt) {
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
      helmetDescription={describeSelections(draft.helmets, helmets.data)}
      onEdit={() => router.back()}
      onContinue={() => router.push('/booking/agreement')}
      onVerify={displayStatus(verification.state) === 'verified' ? undefined : () => router.push('/verification')}
    />
  );
}
