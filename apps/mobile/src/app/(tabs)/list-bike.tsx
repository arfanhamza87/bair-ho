import { COMMISSION_RATE, firstIncompleteStep, LISTING_STEPS } from '@bairho/shared';
import { router } from 'expo-router';
import { CirclePlus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { AppText, ConfirmationModal, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { GarageDashboard, type GarageSection } from '@/features/garage/components/GarageDashboard';
import { useGarage } from '@/features/garage/GarageProvider';
import { payouts, type RequestTab } from '@/features/garage/model';
import { OwnerIntroView } from '@/features/listing/components/OwnerIntroView';
import { listingTitle } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { displayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';
import { combineQueries } from '@/lib/query-state';

/** "••••5678" from the account phone, for the payout line. */
function maskedPhone(phone: string): string {
  return phone ? `••••${phone.slice(-4)}` : '(number to be added)';
}

export default function ListBikeScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const { owner, draft, startDraft, discardDraft } = useOwner();
  const garage = useGarage();
  const catalog = useCatalog();
  const settings = useRentalSettings();
  const verification = useVerification();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [section, setSection] = useState<GarageSection>('overview');
  const [requestTab, setRequestTab] = useState<RequestTab>('pending');

  if (!session) {
    return (
      <Screen>
        <AppText variant="heading">List your bike</AppText>
        <SignInPrompt icon={CirclePlus} title="Earn from your motorcycle" message="Sign in to list your bike and manage rental requests." />
      </Screen>
    );
  }

  const queries = combineQueries(catalog, settings);
  if (queries.error) return <ErrorScreen onRetry={queries.retry} />;
  if (queries.loading) return <LoadingScreen />;

  const models = catalog.data?.models ?? [];
  const commissionRate = settings.data?.commissionRate ?? COMMISSION_RATE;

  function start() {
    // Owner details first (once), then the listing form.
    if (!owner) {
      router.push('/list/owner');
      return;
    }
    startDraft();
    router.push({ pathname: '/list/[step]', params: { step: 'category' } });
  }

  function continueDraft() {
    if (!draft) return;
    const status = displayStatus(verification.state);
    const missing = firstIncompleteStep(draft, {
      now: new Date(),
      identitySubmitted: status === 'pending' || status === 'verified',
    });
    // Resume at the first unfinished step; a complete draft goes to Review.
    const step = !missing || LISTING_STEPS.indexOf(missing) >= LISTING_STEPS.indexOf('review') ? 'review' : missing;
    router.push({ pathname: '/list/[step]', params: { step } });
  }

  // Owners (owner details saved) get the dashboard; everyone else the landing screen.
  if (owner) {
    const now = new Date();
    return (
      <Screen>
        <AppText variant="heading">My Garage</AppText>
        <GarageDashboard
          bikes={garage.bikes}
          requests={garage.requests}
          payouts={payouts(garage.requests, now, commissionRate)}
          now={now}
          commissionRate={commissionRate}
          section={section}
          onChangeSection={setSection}
          requestTab={requestTab}
          onChangeRequestTab={setRequestTab}
          onOpenBike={(bike) =>
            bike.source === 'listing'
              ? router.push({ pathname: '/my-listings/[id]', params: { id: bike.id } })
              : router.push({ pathname: '/garage/[id]', params: { id: bike.id } })
          }
          onOpenRequest={(id) => router.push({ pathname: '/garage/request', params: { id } })}
          onAddBike={start}
          onContinueDraft={draft ? continueDraft : undefined}
          draftTitle={draft ? listingTitle(draft, models) : undefined}
          payoutAccount={maskedPhone(profile?.phone ?? session.user.phone ?? '')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="heading">List your bike</AppText>
      <OwnerIntroView
        commissionRate={commissionRate}
        draft={draft}
        draftTitle={draft ? listingTitle(draft, models) : undefined}
        onStart={start}
        onContinue={continueDraft}
        onDiscard={() => setConfirmDiscard(true)}
      />
      <ConfirmationModal
        visible={confirmDiscard}
        icon={Trash2}
        title="Discard this draft?"
        message="Everything you've entered for this listing will be deleted from this phone."
        confirmLabel="Discard"
        destructive
        onConfirm={() => {
          discardDraft();
          setConfirmDiscard(false);
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
    </Screen>
  );
}
