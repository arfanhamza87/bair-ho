import { OTHER_MODEL_ID, type BikePhotoSlot, type ListingDraft, type ListingStep, type PaperSlot } from '@bairho/shared';

import type { Bike, BikeModel } from '@/types/bike';

export const STEP_TITLE: Record<ListingStep, string> = {
  category: 'Category',
  model: 'Brand and model',
  specs: 'Specifications',
  photos: 'Photos',
  registration: 'Registration papers',
  location: 'Pickup location',
  pricing: 'Pricing',
  availability: 'Availability',
  review: 'Review listing',
  submit: 'Submit for approval',
};

export const STEP_HINT: Record<ListingStep, string> = {
  category: 'What kind of motorcycle is it?',
  model: 'Pick your bike from the list',
  specs: 'Year, mileage and condition',
  photos: 'Clear photos get more bookings',
  registration: 'BairHo checks these before approval',
  location: 'Where renters or our staff collect the bike',
  pricing: 'Set your hourly, daily and monthly prices',
  availability: 'When the bike can be rented',
  review: 'Check everything before submitting',
  submit: 'Last checks before sending',
};

export const PHOTO_SLOT_LABEL: Record<BikePhotoSlot, string> = {
  front: 'Front',
  back: 'Back',
  left: 'Left side',
  right: 'Right side',
  dashboard: 'Dashboard / odometer',
  engine: 'Engine',
};

export const PAPER_LABEL: Record<PaperSlot, string> = {
  registrationFront: 'Registration certificate (front)',
  registrationBack: 'Registration certificate (back)',
  taxToken: 'Tax token',
  insurance: 'Insurance (optional)',
};

export const FEATURE_OPTIONS = [
  'ABS',
  'Disc brakes',
  'LED lights',
  'USB charger',
  'Phone holder',
  'Crash guard',
  'Top box',
  'Digital meter',
] as const;

export const CONDITION_LABEL = { excellent: 'Excellent', good: 'Good', fair: 'Fair' } as const;

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** "Yamaha R15 V4", the custom "Other" name, or a placeholder. */
export function listingTitle(draft: ListingDraft, models: readonly BikeModel[]): string {
  if (draft.modelId === OTHER_MODEL_ID) {
    const name = `${draft.customBrand.trim()} ${draft.customModel.trim()}`.trim();
    return name || 'Other model';
  }
  const model = models.find((item) => item.id === draft.modelId);
  return model ? `${model.brand} ${model.name}` : 'New listing';
}

export function engineCcOf(draft: ListingDraft, models: readonly BikeModel[]): number | null {
  if (draft.modelId === OTHER_MODEL_ID) {
    const cc = Number(draft.customEngineCc);
    return Number.isFinite(cc) && cc > 0 ? cc : null;
  }
  return models.find((item) => item.id === draft.modelId)?.engineCc ?? null;
}

export interface PriceHint {
  basis: 'model' | 'category';
  count: number;
  hour: [number, number];
  day: [number, number];
  month: [number, number];
}

/** Price range of similar listed bikes (same model, else same category). */
export function priceHint(draft: ListingDraft, bikes: readonly Bike[]): PriceHint | null {
  const sameModel = bikes.filter((bike) => bike.model.id === draft.modelId);
  const sameCategory = bikes.filter((bike) => bike.model.category === draft.categoryId);
  const basis = sameModel.length > 0 ? 'model' : 'category';
  const group = sameModel.length > 0 ? sameModel : sameCategory;
  if (group.length === 0) return null;
  const range = (unit: 'hour' | 'day' | 'month'): [number, number] => {
    const values = group.map((bike) => bike.pricing[unit]);
    return [Math.min(...values), Math.max(...values)];
  };
  return { basis, count: group.length, hour: range('hour'), day: range('day'), month: range('month') };
}
