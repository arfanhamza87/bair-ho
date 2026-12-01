import {
  COMMISSION_RATE,
  firstIncompleteStep,
  isListingStep,
  LISTING_STEPS,
  nextListingStep,
  type ListingContext,
  type ListingDraft,
  type ListingStep,
  validateListingStep,
} from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { CirclePlus } from 'lucide-react-native';
import { useState } from 'react';
import { Modal } from 'react-native';

import { EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBikes, useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { CategoryStep, ModelStep, SpecsStep } from '@/features/listing/components/BasicsSteps';
import { AvailabilityStep, LocationStep, PricingStep } from '@/features/listing/components/DetailsSteps';
import { PhotosStep, RegistrationStep } from '@/features/listing/components/MediaSteps';
import { ListingSummary, SubmitStep } from '@/features/listing/components/ReviewSteps';
import { StepScaffold } from '@/features/listing/components/StepScaffold';
import { priceHint } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';
import { photoAt, photoLabel, useListingPhotos } from '@/features/listing/useListingPhotos';
import { DocumentPreviewView } from '@/features/verification/components/VerificationViews';
import { displayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';
import { combineQueries } from '@/lib/query-state';

const DETAIL_STEPS = LISTING_STEPS.slice(0, LISTING_STEPS.indexOf('review'));

export default function ListingStepScreen() {
  const params = useLocalSearchParams<{ step: string; edit?: string }>();
  const step: ListingStep | null = params.step && isListingStep(params.step) ? params.step : null;
  const editing = params.edit === '1';

  const { draft, ready, updateDraft, submitDraft, startDraft } = useOwner();
  const catalog = useCatalog();
  const bikes = useBikes();
  const settings = useRentalSettings();
  const verification = useVerification();
  const photos = useListingPhotos(draft, updateDraft);
  const [showErrors, setShowErrors] = useState(false);

  const queries = combineQueries(catalog, bikes, settings);
  if (queries.error) return <ErrorScreen onRetry={queries.retry} />;
  if (!ready || queries.loading) return <LoadingScreen />;
  if (!step || !draft) {
    return (
      <Screen>
        <EmptyState
          icon={CirclePlus}
          title="No listing in progress"
          message="Start a new listing from the List bike tab."
          actionLabel="Start listing"
          onAction={() => {
            startDraft();
            router.replace({ pathname: '/list/[step]', params: { step: 'category' } });
          }}
        />
      </Screen>
    );
  }

  const status = displayStatus(verification.state);
  const context: ListingContext = { now: new Date(), identitySubmitted: status === 'pending' || status === 'verified' };
  const errors = showErrors ? validateListingStep(step, draft, context) : {};
  const detailsComplete = DETAIL_STEPS.every((item) => Object.keys(validateListingStep(item, draft, context)).length === 0);
  const categories = catalog.data?.categories ?? [];
  const models = catalog.data?.models ?? [];
  const areas = catalog.data?.areas ?? [];
  const commissionRate = settings.data?.commissionRate ?? COMMISSION_RATE;
  const onChange = (patch: Partial<ListingDraft>) => updateDraft(patch);
  const stepProps = { draft, errors, onChange };
  const photoActions = {
    onTakePhoto: photos.take,
    onChooseFromGallery: photos.choose,
    onPreview: photos.openPreview,
    photoError: photos.error,
  };

  function goToStep(target: ListingStep, edit = false) {
    router.push({ pathname: '/list/[step]', params: edit ? { step: target, edit: '1' } : { step: target } });
  }

  function handlePrimary() {
    if (!draft || !step) return;
    if (step === 'review') {
      const missing = firstIncompleteStep(draft, context);
      if (missing && missing !== 'submit') goToStep(missing, true);
      else goToStep('submit');
      return;
    }
    if (Object.keys(validateListingStep(step, draft, context)).length > 0) {
      setShowErrors(true);
      return;
    }
    if (step === 'submit' && !detailsComplete) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    if (step === 'submit') {
      const id = submitDraft();
      if (!id) return;
      router.dismissTo('/list-bike');
      router.push({ pathname: '/list/submitted', params: { id } });
      return;
    }
    if (editing) {
      router.back();
      return;
    }
    const next = nextListingStep(step);
    if (next) goToStep(next);
  }

  const body = (() => {
    switch (step) {
      case 'category':
        return <CategoryStep {...stepProps} categories={categories} />;
      case 'model':
        return <ModelStep {...stepProps} models={models} />;
      case 'specs':
        return <SpecsStep {...stepProps} />;
      case 'photos':
        return <PhotosStep {...stepProps} {...photoActions} />;
      case 'registration':
        return <RegistrationStep {...stepProps} {...photoActions} />;
      case 'location':
        return <LocationStep {...stepProps} areas={areas} />;
      case 'pricing':
        return <PricingStep {...stepProps} hint={priceHint(draft, bikes.data ?? [])} commissionRate={commissionRate} />;
      case 'availability':
        return <AvailabilityStep {...stepProps} now={context.now} />;
      case 'review':
        return (
          <ListingSummary
            draft={draft}
            categories={categories}
            models={models}
            areas={areas}
            commissionRate={commissionRate}
            onEdit={(target) => goToStep(target, true)}
          />
        );
      case 'submit':
        return (
          <SubmitStep
            {...stepProps}
            identitySubmitted={context.identitySubmitted}
            identityLabel={status === 'verified' ? 'Verified' : 'Submitted, waiting for review'}
            onOpenVerification={() => router.push('/verification')}
            detailsComplete={detailsComplete}
          />
        );
    }
  })();

  const primaryLabel =
    step === 'submit' ? 'Submit for approval' : step === 'review' ? 'Continue' : editing ? 'Save and go back' : 'Next';
  const footerError =
    step === 'submit' && showErrors && !detailsComplete
      ? 'Some listing details are missing. Go back to Review to fix them.'
      : Object.keys(errors).length > 0
        ? 'Please fix the highlighted fields'
        : null;
  const previewUri = photos.previewing ? photoAt(draft, photos.previewing) : null;

  return (
    <>
      <StepScaffold step={step} primaryLabel={primaryLabel} onPrimary={handlePrimary} onBack={() => router.back()} footerError={footerError}>
        {body}
      </StepScaffold>
      <Modal visible={Boolean(photos.previewing && previewUri)} animationType="fade" onRequestClose={photos.closePreview}>
        {photos.previewing && previewUri ? (
          <DocumentPreviewView
            label={photoLabel(photos.previewing)}
            uri={previewUri}
            editable
            onRetake={() => {
              const target = photos.previewing!;
              photos.closePreview();
              void photos.take(target);
            }}
            onReplaceFromGallery={() => {
              const target = photos.previewing!;
              photos.closePreview();
              void photos.choose(target);
            }}
            onRemove={() => photos.remove(photos.previewing!)}
            onClose={photos.closePreview}
          />
        ) : null}
      </Modal>
    </>
  );
}
