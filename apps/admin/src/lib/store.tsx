'use client';

/**
 * Demo data store for the admin preview. It loads the sample data once and keeps
 * changes (approvals, edits, deletions) in memory, so they last while you move
 * between pages and reset when the browser tab is refreshed.
 *
 * This is the ONLY file that imports src/mock-data. When the backend is built,
 * the reducer actions become Supabase calls guarded by admin permissions.
 */
import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';

import { OTHER_MODEL_ID } from '@bairho/shared';

import { MOCK_BOOKINGS } from '@/mock-data/bookings';
import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_MODELS } from '@/mock-data/catalog';
import { MOCK_DISPUTES, MOCK_REVIEWS } from '@/mock-data/community';
import { MOCK_HELMETS } from '@/mock-data/helmets';
import { MOCK_LISTINGS } from '@/mock-data/listings';
import { MOCK_USERS } from '@/mock-data/users';

import type {
  AccountStatus,
  AdminUser,
  BikeModel,
  Booking,
  Brand,
  Category,
  Dispute,
  DisputeStatus,
  Helmet,
  Listing,
  Review,
  ReviewStatus,
  VerificationStatus,
} from './types';

export interface AdminState {
  users: AdminUser[];
  listings: Listing[];
  bookings: Booking[];
  categories: Category[];
  brands: Brand[];
  models: BikeModel[];
  helmets: Helmet[];
  reviews: Review[];
  disputes: Dispute[];
}

export type AdminAction =
  | { type: 'listing/approve'; id: string; at: string }
  | { type: 'listing/reject'; id: string; reason: string; at: string }
  | { type: 'user/setStatus'; id: string; status: AccountStatus }
  | { type: 'user/setVerification'; id: string; verification: VerificationStatus }
  | { type: 'category/save'; category: Category }
  | { type: 'category/delete'; id: string }
  | { type: 'brand/save'; brand: Brand }
  | { type: 'brand/delete'; id: string }
  | { type: 'model/save'; model: BikeModel }
  | { type: 'model/delete'; id: string }
  | { type: 'helmet/save'; helmet: Helmet }
  | { type: 'review/setStatus'; id: string; status: ReviewStatus }
  | { type: 'dispute/update'; id: string; status: DisputeStatus; resolution: string | null };

export function initialAdminState(): AdminState {
  return {
    users: MOCK_USERS,
    listings: MOCK_LISTINGS,
    bookings: MOCK_BOOKINGS,
    categories: MOCK_CATEGORIES,
    brands: MOCK_BRANDS,
    models: MOCK_MODELS,
    helmets: MOCK_HELMETS,
    reviews: MOCK_REVIEWS,
    disputes: MOCK_DISPUTES,
  };
}

function upsert<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some((existing) => existing.id === item.id)
    ? items.map((existing) => (existing.id === item.id ? item : existing))
    : [...items, item];
}

function patch<T extends { id: string }>(items: T[], id: string, changes: Partial<T>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...changes } : item));
}

export function adminReducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case 'listing/approve':
      return { ...state, listings: patch(state.listings, action.id, { status: 'approved', reviewedAt: action.at, rejectionReason: null }) };
    case 'listing/reject':
      return { ...state, listings: patch(state.listings, action.id, { status: 'rejected', reviewedAt: action.at, rejectionReason: action.reason }) };
    case 'user/setStatus':
      return { ...state, users: patch(state.users, action.id, { accountStatus: action.status }) };
    case 'user/setVerification':
      return { ...state, users: patch(state.users, action.id, { verification: action.verification }) };
    case 'category/save':
      return { ...state, categories: upsert(state.categories, action.category) };
    case 'category/delete':
      // Refuse to orphan models: the UI explains why the delete is blocked.
      if (state.models.some((model) => model.categoryId === action.id)) return state;
      return { ...state, categories: state.categories.filter((item) => item.id !== action.id) };
    case 'brand/save':
      return { ...state, brands: upsert(state.brands, action.brand) };
    case 'brand/delete':
      if (state.models.some((model) => model.brandId === action.id)) return state;
      return { ...state, brands: state.brands.filter((item) => item.id !== action.id) };
    case 'model/save':
      return { ...state, models: upsert(state.models, action.model) };
    case 'model/delete':
      if (state.listings.some((listing) => listing.modelId === action.id)) return state;
      return { ...state, models: state.models.filter((item) => item.id !== action.id) };
    case 'helmet/save':
      return { ...state, helmets: upsert(state.helmets, action.helmet) };
    case 'review/setStatus':
      return { ...state, reviews: patch(state.reviews, action.id, { status: action.status }) };
    case 'dispute/update':
      return { ...state, disputes: patch(state.disputes, action.id, { status: action.status, resolution: action.resolution }) };
  }
}

/** Fast lookups by id plus readable names, rebuilt whenever the state changes. */
export function buildLookups(state: AdminState) {
  const byId = <T extends { id: string }>(items: T[]) => new Map(items.map((item) => [item.id, item]));
  const users = byId(state.users);
  const listings = byId(state.listings);
  const models = byId(state.models);
  const brands = byId(state.brands);
  const categories = byId(state.categories);
  const helmets = byId(state.helmets);
  const bookings = byId(state.bookings);

  const modelName = (modelId: string) => {
    if (modelId === OTHER_MODEL_ID) return 'Other model (needs review)';
    const model = models.get(modelId);
    if (!model) return 'Unknown model';
    return `${brands.get(model.brandId)?.name ?? ''} ${model.name}`.trim();
  };

  return {
    users,
    listings,
    models,
    brands,
    categories,
    helmets,
    bookings,
    modelName,
    listingName: (listingId: string) => {
      const listing = listings.get(listingId);
      return listing ? modelName(listing.modelId) : 'Removed listing';
    },
    userName: (userId: string) => users.get(userId)?.name ?? 'Unknown user',
  };
}

export type AdminLookups = ReturnType<typeof buildLookups>;

interface AdminContextValue {
  state: AdminState;
  dispatch: Dispatch<AdminAction>;
  lookups: AdminLookups;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminStoreProvider({ children, initialState }: { children: ReactNode; initialState?: AdminState }) {
  const [state, dispatch] = useReducer(adminReducer, initialState ?? null, (seed) => seed ?? initialAdminState());
  const value = useMemo(() => ({ state, dispatch, lookups: buildLookups(state) }), [state]);
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin must be used inside <AdminStoreProvider>');
  return value;
}
