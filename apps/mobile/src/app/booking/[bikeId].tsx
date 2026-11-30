import { router, useLocalSearchParams } from 'expo-router';
import { CalendarCheck, CircleAlert } from 'lucide-react-native';
import { useEffect } from 'react';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { EmptyState, LoadingSkeleton, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { BookingFormView } from '@/features/booking/components/BookingFormView';
import { useHelmets } from '@/features/helmets/api';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function BookingFormScreen() {
  const { bikeId } = useLocalSearchParams<{ bikeId: string }>();
  const { session } = useAuth();
  const bikeQuery = useBike(bikeId);
  const settings = useRentalSettings();
  const helmets = useHelmets();
  const { draft, start, update } = useBookingDraft();

  useEffect(() => {
    if (bikeId) start(bikeId);
  }, [bikeId, start]);

  if (!session) {
    return (
      <Screen>
        <CustomHeader title="Book this bike" showBack onBack={goBack} />
        <SignInPrompt
          icon={CalendarCheck}
          title="Sign in to book"
          message="Create an account or log in with your mobile number to book this bike."
        />
      </Screen>
    );
  }

  if (bikeQuery.isPending || settings.isPending || helmets.isPending || !draft || draft.bikeId !== bikeId) {
    return (
      <Screen>
        <LoadingSkeleton height={90} radius={16} />
        <LoadingSkeleton height={70} radius={12} style={{ marginTop: 24 }} />
        <LoadingSkeleton height={70} radius={12} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  const bike = bikeQuery.data;
  if (!bike || !settings.data) {
    return (
      <Screen>
        <CustomHeader title="Book this bike" showBack onBack={goBack} />
        <EmptyState
          icon={CircleAlert}
          title="Bike not found"
          message="This listing may have been removed."
          actionLabel="Back to home"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  if (bike.availability !== 'available') {
    return (
      <Screen>
        <CustomHeader title="Book this bike" showBack onBack={goBack} />
        <EmptyState
          icon={CalendarCheck}
          title="Not available right now"
          message="This bike is booked or in maintenance. Try another bike in Explore."
          actionLabel="Back"
          onAction={goBack}
        />
      </Screen>
    );
  }

  return (
    <BookingFormView
      bike={bike}
      settings={settings.data}
      helmets={helmets.data ?? []}
      draft={draft}
      onChange={update}
      onBack={goBack}
      onChooseHelmets={() => router.push('/booking/helmets')}
      onReview={() => router.push('/booking/review')}
    />
  );
}
