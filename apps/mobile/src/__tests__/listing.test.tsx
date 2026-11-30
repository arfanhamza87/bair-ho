import {
  emptyListingDraft,
  firstIncompleteStep,
  isValidRegistrationNumber,
  ownerEarning,
  ownerProfileSchema,
  validateListingStep,
  validatePricing,
  type ListingContext,
  type ListingDraft,
} from '@bairho/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchBikes, fetchCatalog } from '@/features/bikes/api';
import { CategoryStep, ModelStep } from '@/features/listing/components/BasicsSteps';
import { PricingStep } from '@/features/listing/components/DetailsSteps';
import { PhotosStep } from '@/features/listing/components/MediaSteps';
import { OwnerRegistrationView } from '@/features/listing/components/OwnerRegistrationView';
import { SubmitStep } from '@/features/listing/components/ReviewSteps';
import { StepScaffold } from '@/features/listing/components/StepScaffold';
import { listingTitle, priceHint } from '@/features/listing/content';
import { ownerStorageKey, OwnerProvider, useOwner } from '@/features/listing/OwnerProvider';
import { setPhoto } from '@/features/listing/useListingPhotos';
import type { Bike, BikeCategory, BikeModel } from '@/types/bike';

jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({ session: { user: { id: 'owner-1' } } }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const NOW = new Date(2026, 11, 1, 9, 0);
const CTX: ListingContext = { now: NOW, identitySubmitted: true };
const button = (name: string | RegExp) => screen.getByRole('button', { name });

/** A draft that passes every step. */
function completeDraft(): ListingDraft {
  return {
    ...emptyListingDraft(),
    categoryId: 'sport',
    modelId: 'yamaha-r15-v4',
    year: '2022',
    odometerKm: '12500',
    condition: 'good',
    description: 'Serviced every 3,000 km, new tyres in October.',
    photos: { front: 'f', back: 'b', left: 'l', right: 'r', dashboard: 'd', engine: 'e' },
    registrationNumber: 'DHAKA METRO-LA-12-3456',
    papers: { registrationFront: 'rf', registrationBack: 'rb', taxToken: 'tt', insurance: null },
    areaId: 'dhaka-banani',
    address: 'House 12, Road 5, Banani',
    pricing: { hour: '200', day: '1,400', month: '28000' },
    availableFrom: new Date(2026, 11, 2).toISOString(),
    declarationAccepted: true,
  };
}

let categories: BikeCategory[];
let models: BikeModel[];
let bikes: Bike[];

beforeAll(async () => {
  const catalog = await fetchCatalog();
  categories = catalog.categories;
  models = catalog.models;
  bikes = await fetchBikes();
});

describe('listing rules', () => {
  it('a complete draft passes every step', () => {
    expect(firstIncompleteStep(completeDraft(), CTX)).toBeNull();
  });

  it('an empty draft starts at category', () => {
    expect(firstIncompleteStep(emptyListingDraft(), CTX)).toBe('category');
  });

  it('requires all 6 photos', () => {
    const draft = completeDraft();
    draft.photos.engine = null;
    expect(validateListingStep('photos', draft, CTX).photos).toBe('Add all 6 required photos');
  });

  it('requires registration certificate (both sides) and tax token, insurance optional', () => {
    const draft = completeDraft();
    expect(validateListingStep('registration', draft, CTX)).toEqual({});
    draft.papers.taxToken = null;
    expect(validateListingStep('registration', draft, CTX).papers).toMatch(/tax token/);
  });

  it('checks the registration number loosely', () => {
    expect(isValidRegistrationNumber('DHAKA METRO-LA-12-3456')).toBe(true);
    expect(isValidRegistrationNumber('CHATTA METRO HA 11 2233')).toBe(true);
    expect(isValidRegistrationNumber('ABC')).toBe(false);
    expect(isValidRegistrationNumber('DHAKA METRO-LA')).toBe(false);
  });

  it('allows "Other" models with brand, model and engine size', () => {
    const draft = { ...completeDraft(), modelId: 'other', customBrand: 'TVS', customModel: '', customEngineCc: '20' };
    const errors = validateListingStep('model', draft, CTX);
    expect(errors.customModel).toBeDefined();
    expect(errors.customEngineCc).toBeDefined();
    expect(validateListingStep('model', { ...draft, customModel: 'Apache RTR 160', customEngineCc: '160' }, CTX)).toEqual({});
    expect(listingTitle({ ...draft, customModel: 'Apache RTR 160' }, models)).toBe('TVS Apache RTR 160');
  });

  it('has no bike-age limit (any real year)', () => {
    expect(validateListingStep('specs', { ...completeDraft(), year: '1998' }, CTX).year).toBeUndefined();
    expect(validateListingStep('specs', { ...completeDraft(), year: '2028' }, CTX).year).toBeDefined();
  });

  it('prices must be whole taka and increase hour < day < month', () => {
    expect(validatePricing({ hour: '200', day: '1,400', month: '28000' })).toEqual({});
    expect(validatePricing({ hour: '', day: '150', month: '100' })).toEqual(
      expect.objectContaining({ hour: expect.any(String), month: 'Monthly price should be more than the daily price' }),
    );
    expect(ownerEarning(1400, 0.3)).toBe(980);
  });

  it('start date cannot be in the past; at least one day must be chosen', () => {
    const errors = validateListingStep('availability', { ...completeDraft(), availableDays: [], availableFrom: new Date(2026, 10, 30).toISOString() }, CTX);
    expect(errors.availableDays).toBeDefined();
    expect(errors.availableFrom).toBe('The start date can’t be in the past');
  });

  it('submitting needs identity verification and the declaration', () => {
    const errors = validateListingStep('submit', { ...completeDraft(), declarationAccepted: false }, { now: NOW, identitySubmitted: false });
    expect(Object.keys(errors).sort()).toEqual(['declarationAccepted', 'identity']);
  });

  it('owner profile: shops need a shop name and trade licence', () => {
    const base = { fullName: 'Rahim Uddin', ownerType: 'shop' as const, address: 'House 1, Road 2, Mirpur', shopName: '', tradeLicence: '', about: '' };
    const result = ownerProfileSchema.safeParse(base);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0]).sort()).toEqual(['shopName', 'tradeLicence']);
    expect(ownerProfileSchema.safeParse({ ...base, ownerType: 'individual' }).success).toBe(true);
  });

  it('suggests prices from the same model, else the same category', () => {
    const hint = priceHint(completeDraft(), bikes)!;
    expect(hint.basis).toBe('model');
    expect(priceHint({ ...completeDraft(), modelId: 'other' }, bikes)!.basis).toBe('category');
  });

  it('setPhoto puts and removes photos, papers and extras', () => {
    const draft = emptyListingDraft();
    expect(setPhoto(draft, { kind: 'photo', slot: 'front' }, 'a').photos?.front).toBe('a');
    expect(setPhoto(draft, { kind: 'paper', slot: 'taxToken' }, 'b').papers?.taxToken).toBe('b');
    expect(setPhoto({ ...draft, extraPhotos: ['x', 'y'] }, { kind: 'extra', index: 0 }, null).extraPhotos).toEqual(['y']);
  });
});

function DraftHarness({ render: renderStep }: { render: (draft: ListingDraft, onChange: (patch: Partial<ListingDraft>) => void) => React.ReactNode }) {
  const [draft, setDraft] = useState<ListingDraft>(emptyListingDraft());
  return <>{renderStep(draft, (patch) => setDraft((current) => ({ ...current, ...patch })))}</>;
}

describe('listing steps', () => {
  it('category then model: choosing a model, or "Other" shows extra fields', async () => {
    await render(
      <DraftHarness
        render={(draft, onChange) => (
          <>
            <CategoryStep draft={draft} errors={{}} onChange={onChange} categories={categories} />
            <ModelStep draft={draft} errors={{}} onChange={onChange} models={models} />
          </>
        )}
      />,
    );
    await fireEvent.press(screen.getByRole('radio', { name: /^Sports/ }));
    expect(screen.getByRole('radio', { name: 'Yamaha R15 V4, 155cc' })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: /Honda NX200/ })).toBeNull(); // adventure, not sport
    await fireEvent.press(screen.getByRole('button', { name: 'Suzuki' }));
    expect(screen.queryByRole('radio', { name: /Yamaha R15 V4/ })).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: /^Other model/ }));
    expect(screen.getByLabelText('Engine size (cc)')).toBeTruthy();
  });

  it('photos step shows 6 required slots with camera and gallery actions', async () => {
    const onTakePhoto = jest.fn();
    const onChooseFromGallery = jest.fn();
    await render(
      <PhotosStep
        draft={{ ...emptyListingDraft(), photos: { ...emptyListingDraft().photos, front: 'file:///front.jpg' } }}
        errors={{ photos: 'Add all 6 required photos' }}
        onChange={() => undefined}
        onTakePhoto={onTakePhoto}
        onChooseFromGallery={onChooseFromGallery}
        onPreview={() => undefined}
      />,
    );
    expect(screen.getByText(/1 of 6 required photos added/)).toBeTruthy();
    expect(screen.getByRole('imagebutton', { name: 'Front photo added. Open preview' })).toBeTruthy();
    await fireEvent.press(button('Take photo: Engine'));
    expect(onTakePhoto).toHaveBeenCalledWith({ kind: 'photo', slot: 'engine' });
    await fireEvent.press(button('Choose from gallery: Dashboard / odometer'));
    expect(onChooseFromGallery).toHaveBeenCalledWith({ kind: 'photo', slot: 'dashboard' });
    expect(screen.getByText('Add all 6 required photos')).toBeTruthy();
  });

  it('pricing shows what the owner earns after commission', async () => {
    await render(
      <DraftHarness
        render={(draft, onChange) => (
          <PricingStep draft={{ ...draft, modelId: 'yamaha-r15-v4' }} errors={{}} onChange={onChange} hint={null} commissionRate={0.3} />
        )}
      />,
    );
    await fireEvent.changeText(screen.getByLabelText('Daily price'), '1400');
    expect(screen.getByText('You earn ৳980 per day')).toBeTruthy();
  });

  it('submit step asks for identity verification when missing', async () => {
    const onOpenVerification = jest.fn();
    await render(
      <SubmitStep
        draft={completeDraft()}
        errors={{}}
        onChange={() => undefined}
        identitySubmitted={false}
        identityLabel=""
        onOpenVerification={onOpenVerification}
        detailsComplete
      />,
    );
    await fireEvent.press(button('Verify now'));
    expect(onOpenVerification).toHaveBeenCalled();
  });

  it('scaffold shows the step number and progress', async () => {
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <StepScaffold step="photos" primaryLabel="Next" onPrimary={() => undefined} onBack={() => undefined}>
          {null}
        </StepScaffold>
      </SafeAreaProvider>,
    );
    expect(screen.getByLabelText('Step 4 of 10')).toBeTruthy();
    expect(screen.getByText('Photos')).toBeTruthy();
  });
});

describe('OwnerRegistrationView', () => {
  it('validates the address and shop fields, then submits', async () => {
    const onSubmit = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <OwnerRegistrationView
          initial={{ fullName: 'Rahim Uddin', ownerType: 'individual', address: '', shopName: '', tradeLicence: '', about: '' }}
          phone="8801712345678"
          onSubmit={onSubmit}
        />
      </SafeAreaProvider>,
    );
    await fireEvent.press(button('Rental shop'));
    await fireEvent.press(button('Continue to listing'));
    expect(screen.getByText('Enter your full address')).toBeTruthy();
    expect(screen.getByText('Enter your shop name')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.press(button('Individual'));
    await fireEvent.changeText(screen.getByLabelText('Address'), 'House 1, Road 2, Mirpur, Dhaka');
    await fireEvent.press(button('Continue to listing'));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ fullName: 'Rahim Uddin', ownerType: 'individual' }));
  });
});

describe('OwnerProvider', () => {
  function Probe() {
    const { ready, draft, listings, startDraft, updateDraft, submitDraft } = useOwner();
    return (
      <>
        <Text>{ready ? `draft:${draft ? draft.year || 'empty' : 'none'} listings:${listings.length}` : 'loading'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="start" onPress={startDraft} />
        <Pressable accessibilityRole="button" accessibilityLabel="year" onPress={() => updateDraft({ year: '2022' })} />
        <Pressable accessibilityRole="button" accessibilityLabel="submit" onPress={() => submitDraft(NOW)} />
      </>
    );
  }

  it('keeps a draft, then moves it to pending listings, saved per account', async () => {
    await AsyncStorage.clear();
    await render(
      <OwnerProvider>
        <Probe />
      </OwnerProvider>,
    );
    expect(await screen.findByText('draft:none listings:0')).toBeTruthy();
    await fireEvent.press(button('start'));
    await fireEvent.press(button('year'));
    expect(screen.getByText('draft:2022 listings:0')).toBeTruthy();
    await fireEvent.press(button('submit'));
    expect(screen.getByText('draft:none listings:1')).toBeTruthy();
    const saved = JSON.parse((await AsyncStorage.getItem(ownerStorageKey('owner-1'))) ?? '{}');
    expect(saved.listings[0]).toEqual(expect.objectContaining({ status: 'pending' }));
    expect(saved.listings[0].id).toMatch(/^LS-261201-\d{4}$/);
  });
});
