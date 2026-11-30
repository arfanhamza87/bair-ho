/**
 * Bike listing rules (owner side). Pure functions shared by the app, and later
 * the server and admin panel. Owner decisions (2026-11-30):
 * - 6 bike photos are required (front, back, both sides, dashboard, engine).
 * - Registration papers (certificate front/back and tax token) are required.
 * - Models not in BairHo's list are allowed ("Other"), checked by admin.
 * - No limit on the bike's age.
 * - The owner's identity verification must be submitted before a listing.
 */

export const LISTING_STEPS = [
  'category',
  'model',
  'specs',
  'photos',
  'registration',
  'location',
  'pricing',
  'availability',
  'review',
  'submit',
] as const;
export type ListingStep = (typeof LISTING_STEPS)[number];

export const BIKE_PHOTO_SLOTS = ['front', 'back', 'left', 'right', 'dashboard', 'engine'] as const;
export type BikePhotoSlot = (typeof BIKE_PHOTO_SLOTS)[number];

export const PAPER_SLOTS = ['registrationFront', 'registrationBack', 'taxToken', 'insurance'] as const;
export type PaperSlot = (typeof PAPER_SLOTS)[number];
/** Insurance is optional; the rest are required. */
export const REQUIRED_PAPERS: readonly PaperSlot[] = ['registrationFront', 'registrationBack', 'taxToken'];

export const OTHER_MODEL_ID = 'other';

export const LISTING_RULES = {
  maxExtraPhotos: 4,
  descriptionMin: 20,
  descriptionMax: 600,
  addressMin: 10,
  /** No age limit was set; years before this are treated as typing mistakes. */
  earliestYear: 1950,
  minEngineCc: 50,
  maxEngineCc: 2000,
  maxOdometerKm: 999_999,
  maxPrice: 1_000_000,
  /** How far ahead the "available from" date can be. */
  maxStartDays: 90,
} as const;

export type ListingCondition = 'excellent' | 'good' | 'fair';

/**
 * A listing being filled in. Numbers are kept as the text the owner typed so
 * the form can show exactly what was entered; validation parses them.
 */
export interface ListingDraft {
  categoryId: string | null;
  /** A catalog model id, or OTHER_MODEL_ID. */
  modelId: string | null;
  customBrand: string;
  customModel: string;
  customEngineCc: string;
  year: string;
  transmission: 'manual' | 'automatic';
  odometerKm: string;
  condition: ListingCondition | null;
  colour: string;
  features: string[];
  description: string;
  /** Local photo URIs (not uploaded in the preview). */
  photos: Record<BikePhotoSlot, string | null>;
  extraPhotos: string[];
  registrationNumber: string;
  papers: Record<PaperSlot, string | null>;
  areaId: string | null;
  address: string;
  landmark: string;
  doorstepDelivery: boolean;
  pricing: { hour: string; day: string; month: string };
  /** 0 = Sunday … 6 = Saturday. */
  availableDays: number[];
  /** ISO date (local midnight) the bike can first be rented. */
  availableFrom: string | null;
  declarationAccepted: boolean;
}

export function emptyListingDraft(): ListingDraft {
  return {
    categoryId: null,
    modelId: null,
    customBrand: '',
    customModel: '',
    customEngineCc: '',
    year: '',
    transmission: 'manual',
    odometerKm: '',
    condition: null,
    colour: '',
    features: [],
    description: '',
    photos: { front: null, back: null, left: null, right: null, dashboard: null, engine: null },
    extraPhotos: [],
    registrationNumber: '',
    papers: { registrationFront: null, registrationBack: null, taxToken: null, insurance: null },
    areaId: null,
    address: '',
    landmark: '',
    doorstepDelivery: true,
    pricing: { hour: '', day: '', month: '' },
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    availableFrom: null,
    declarationAccepted: false,
  };
}

export interface ListingContext {
  now: Date;
  /** True once the owner has submitted (or passed) identity verification. */
  identitySubmitted: boolean;
}

export type ListingErrors = Partial<Record<string, string>>;

/** Whole number from typed text, or null if it isn't one. */
export function parseWholeNumber(text: string): number | null {
  const clean = text.replace(/,/g, '').trim();
  if (!/^\d+$/.test(clean)) return null;
  return Number(clean);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Registration number as printed on BRTA papers, e.g. "DHAKA METRO-LA-12-3456".
 * Checked loosely (letters, digits, spaces, hyphens, ends in the serial number);
 * the admin verifies it against the papers.
 */
export function isValidRegistrationNumber(value: string): boolean {
  const text = value.trim();
  return text.length >= 6 && text.length <= 30 && /^[\p{L}\p{M}\d][\p{L}\p{M}\d .-]*\d$/u.test(text);
}

export function validatePricing(pricing: ListingDraft['pricing']): ListingErrors {
  const errors: ListingErrors = {};
  const values = { hour: parseWholeNumber(pricing.hour), day: parseWholeNumber(pricing.day), month: parseWholeNumber(pricing.month) };
  for (const key of ['hour', 'day', 'month'] as const) {
    const value = values[key];
    if (value === null || value <= 0) errors[key] = 'Enter a price in whole taka';
    else if (value > LISTING_RULES.maxPrice) errors[key] = 'That price looks too high';
  }
  if (!errors.hour && !errors.day && values.day! <= values.hour!) errors.day = 'Daily price should be more than the hourly price';
  if (!errors.day && !errors.month && values.month! <= values.day!) errors.month = 'Monthly price should be more than the daily price';
  return errors;
}

/** Field errors for one step (empty object = step complete). */
export function validateListingStep(step: ListingStep, draft: ListingDraft, context: ListingContext): ListingErrors {
  const errors: ListingErrors = {};
  switch (step) {
    case 'category':
      if (!draft.categoryId) errors.categoryId = 'Choose a category';
      break;

    case 'model':
      if (!draft.modelId) errors.modelId = 'Choose your model';
      if (draft.modelId === OTHER_MODEL_ID) {
        if (draft.customBrand.trim().length < 2) errors.customBrand = 'Enter the brand';
        if (draft.customModel.trim().length < 1) errors.customModel = 'Enter the model';
        const cc = parseWholeNumber(draft.customEngineCc);
        if (cc === null || cc < LISTING_RULES.minEngineCc || cc > LISTING_RULES.maxEngineCc) {
          errors.customEngineCc = `Enter the engine size (${LISTING_RULES.minEngineCc}–${LISTING_RULES.maxEngineCc} cc)`;
        }
      }
      break;

    case 'specs': {
      const year = parseWholeNumber(draft.year);
      const latest = context.now.getFullYear() + 1;
      if (year === null || year < LISTING_RULES.earliestYear || year > latest) errors.year = `Enter a year between ${LISTING_RULES.earliestYear} and ${latest}`;
      const km = parseWholeNumber(draft.odometerKm);
      if (km === null || km > LISTING_RULES.maxOdometerKm) errors.odometerKm = 'Enter the odometer reading in km';
      if (!draft.condition) errors.condition = 'Choose the condition';
      const length = draft.description.trim().length;
      if (length < LISTING_RULES.descriptionMin) errors.description = `Write at least ${LISTING_RULES.descriptionMin} characters`;
      else if (length > LISTING_RULES.descriptionMax) errors.description = `Keep it under ${LISTING_RULES.descriptionMax} characters`;
      break;
    }

    case 'photos':
      if (BIKE_PHOTO_SLOTS.some((slot) => !draft.photos[slot])) errors.photos = `Add all ${BIKE_PHOTO_SLOTS.length} required photos`;
      if (draft.extraPhotos.length > LISTING_RULES.maxExtraPhotos) errors.extraPhotos = `Up to ${LISTING_RULES.maxExtraPhotos} extra photos`;
      break;

    case 'registration':
      if (!isValidRegistrationNumber(draft.registrationNumber)) errors.registrationNumber = 'Enter the number exactly as on your registration papers';
      if (REQUIRED_PAPERS.some((slot) => !draft.papers[slot])) errors.papers = 'Add photos of the registration certificate (both sides) and tax token';
      break;

    case 'location':
      if (!draft.areaId) errors.areaId = 'Choose the area';
      if (draft.address.trim().length < LISTING_RULES.addressMin) errors.address = 'Enter the full pickup address';
      break;

    case 'pricing':
      Object.assign(errors, validatePricing(draft.pricing));
      break;

    case 'availability': {
      if (draft.availableDays.length === 0) errors.availableDays = 'Choose at least one day';
      if (!draft.availableFrom) errors.availableFrom = 'Choose a start date';
      else {
        const from = startOfDay(new Date(draft.availableFrom)).getTime();
        const today = startOfDay(context.now).getTime();
        if (from < today) errors.availableFrom = 'The start date can’t be in the past';
        else if (from > today + LISTING_RULES.maxStartDays * 24 * 60 * 60 * 1000) errors.availableFrom = `Choose a date within ${LISTING_RULES.maxStartDays} days`;
      }
      break;
    }

    case 'review':
      break;

    case 'submit':
      if (!context.identitySubmitted) errors.identity = 'Submit your identity verification first';
      if (!draft.declarationAccepted) errors.declarationAccepted = 'Please confirm the declaration';
      break;
  }
  return errors;
}

/** The first step that still has errors (the review step is never "incomplete"). */
export function firstIncompleteStep(draft: ListingDraft, context: ListingContext): ListingStep | null {
  return LISTING_STEPS.find((step) => Object.keys(validateListingStep(step, draft, context)).length > 0) ?? null;
}

export function nextListingStep(step: ListingStep): ListingStep | null {
  return LISTING_STEPS[LISTING_STEPS.indexOf(step) + 1] ?? null;
}

export function isListingStep(value: string): value is ListingStep {
  return (LISTING_STEPS as readonly string[]).includes(value);
}

/** What the owner receives from a rental after BairHo's commission. */
export function ownerEarning(price: number, commissionRate: number): number {
  return Math.round(price * (1 - commissionRate));
}
