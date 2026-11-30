import { firstIncompleteStep, LISTING_STEPS } from '@bairho/shared';
import { router } from 'expo-router';
import { CirclePlus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, ConfirmationModal, PrimaryButton, Screen, SectionHeader } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { ListingCard } from '@/features/listing/components/MyListings';
import { OwnerIntroView } from '@/features/listing/components/OwnerIntroView';
import { listingTitle } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';
import { displayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';

export default function ListBikeScreen() {
  const { session } = useAuth();
  const { owner, draft, listings, startDraft, discardDraft } = useOwner();
  const catalog = useCatalog();
  const settings = useRentalSettings();
  const verification = useVerification();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (!session) {
    return (
      <Screen>
        <AppText variant="heading">List your bike</AppText>
        <SignInPrompt icon={CirclePlus} title="Earn from your motorcycle" message="Sign in to list your bike and manage rental requests." />
      </Screen>
    );
  }

  const models = catalog.data?.models ?? [];
  const commissionRate = settings.data?.commissionRate ?? 0.3;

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

  return (
    <Screen>
      <AppText variant="heading">{listings.length ? 'My listings' : 'List your bike'}</AppText>

      {listings.length ? (
        <View>
          <View className="mt-5" style={{ gap: 10 }}>
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                models={models}
                onPress={() => router.push({ pathname: '/my-listings/[id]', params: { id: listing.id } })}
              />
            ))}
          </View>
          {draft ? (
            <View className="mt-6">
              <SectionHeader title="Draft" />
              <AppText variant="bodySm" tone="secondary" className="mt-1">
                {listingTitle(draft, models)} · saved on this phone
              </AppText>
              <View className="mt-3 flex-row" style={{ gap: 8 }}>
                <PrimaryButton label="Continue listing" onPress={continueDraft} className="flex-1" />
              </View>
            </View>
          ) : (
            <PrimaryButton label="List another bike" leftIcon={CirclePlus} onPress={start} className="mt-6" />
          )}
        </View>
      ) : (
        <OwnerIntroView
          commissionRate={commissionRate}
          draft={draft}
          draftTitle={draft ? listingTitle(draft, models) : undefined}
          onStart={start}
          onContinue={continueDraft}
          onDiscard={() => setConfirmDiscard(true)}
        />
      )}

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
