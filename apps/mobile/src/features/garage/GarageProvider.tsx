import { parseWholeNumber, type OwnerDecision } from '@bairho/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { useBikes, useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { listingTitle } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';

import { fetchSampleGarage } from './api';
import {
  applyDecisions,
  applyEdits,
  buildSampleBike,
  buildSampleRequests,
  type BikeEdits,
  type GarageBike,
  type OwnerRequest,
  type SavedDecision,
} from './model';

/** Owner actions saved per account on this device (no server yet). */
export const garageStorageKey = (userId: string) => `bairho.garage.v1.${userId}`;

interface SavedData {
  decisions: Record<string, SavedDecision>;
  edits: Record<string, BikeEdits>;
}

const EMPTY: SavedData = { decisions: {}, edits: {} };

interface GarageState {
  ready: boolean;
  bikes: GarageBike[];
  requests: OwnerRequest[];
  findBike: (id: string) => GarageBike | undefined;
  findRequest: (id: string) => OwnerRequest | undefined;
  decide: (requestId: string, decision: OwnerDecision, reason?: string) => void;
  editBike: (bikeId: string, edits: BikeEdits) => void;
}

const GarageContext = createContext<GarageState | null>(null);

function parse(saved: string | null): SavedData {
  if (!saved) return EMPTY;
  try {
    const value = JSON.parse(saved) as Partial<SavedData>;
    return { decisions: value.decisions ?? {}, edits: value.edits ?? {} };
  } catch {
    return EMPTY;
  }
}

export function GarageProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const account = session?.user.id ?? 'guest';
  const [store, setStore] = useState<{ account: string; data: SavedData; ready: boolean }>({ account, data: EMPTY, ready: false });

  if (store.account !== account) setStore({ account, data: EMPTY, ready: false });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(garageStorageKey(account))
      .catch(() => null)
      .then((saved) => {
        if (active) setStore({ account, data: parse(saved), ready: true });
      });
    return () => {
      active = false;
    };
  }, [account]);

  const bikesQuery = useBikes();
  const catalog = useCatalog();
  const settings = useRentalSettings();
  const { listings } = useOwner();

  const sample = useMemo(() => {
    if (!bikesQuery.data || !settings.data) return { bikes: [] as GarageBike[], requests: [] as OwnerRequest[] };
    const now = new Date();
    const { bikes: bikeSpecs, requests: requestSpecs } = fetchSampleGarage();
    const bikes = bikeSpecs.flatMap((spec) => {
      const bike = bikesQuery.data.find((item) => item.id === spec.bikeId);
      return bike ? [buildSampleBike(spec, bike, now)] : [];
    });
    return { bikes, requests: buildSampleRequests(requestSpecs, bikesQuery.data, settings.data, now) };
  }, [bikesQuery.data, settings.data]);

  const bikes = useMemo(() => {
    const models = catalog.data?.models ?? [];
    const areas = catalog.data?.areas ?? [];
    // The owner's own submitted listings, shown as "Pending approval".
    const own: GarageBike[] = listings.map((listing) => {
      const area = areas.find((item) => item.id === listing.draft.areaId);
      return {
        id: listing.id,
        source: 'listing',
        title: listingTitle(listing.draft, models),
        imageUrl: listing.draft.photos.front ?? undefined,
        areaLabel: area ? `${area.name}, ${area.city}` : '',
        pricing: {
          hour: parseWholeNumber(listing.draft.pricing.hour) ?? 0,
          day: parseWholeNumber(listing.draft.pricing.day) ?? 0,
          month: parseWholeNumber(listing.draft.pricing.month) ?? 0,
        },
        status: 'pending',
        blockedDates: [],
        availableDays: listing.draft.availableDays,
        description: listing.draft.description,
        features: listing.draft.features,
        condition: listing.draft.condition ?? 'good',
        doorstepDelivery: listing.draft.doorstepDelivery,
      };
    });
    return [...own, ...sample.bikes.map((bike) => applyEdits(bike, store.data.edits[bike.id]))];
  }, [listings, sample.bikes, store.data.edits, catalog.data]);

  const requests = useMemo(() => applyDecisions(sample.requests, store.data.decisions), [sample.requests, store.data.decisions]);

  function save(change: (data: SavedData) => SavedData) {
    setStore((current) => {
      const data = change(current.data);
      AsyncStorage.setItem(garageStorageKey(current.account), JSON.stringify(data)).catch(() => undefined);
      return { ...current, data };
    });
  }

  const value: GarageState = {
    ready: store.ready,
    bikes,
    requests,
    findBike: (id) => bikes.find((bike) => bike.id === id),
    findRequest: (id) => requests.find((request) => request.id === id),
    decide: (requestId, decision, reason) =>
      save((data) => ({
        ...data,
        decisions: { ...data.decisions, [requestId]: { decision, at: new Date().toISOString(), ...(reason ? { reason } : {}) } },
      })),
    editBike: (bikeId, edits) =>
      save((data) => ({ ...data, edits: { ...data.edits, [bikeId]: { ...data.edits[bikeId], ...edits } } })),
  };

  return <GarageContext value={value}>{children}</GarageContext>;
}

export function useGarage(): GarageState {
  const context = use(GarageContext);
  if (!context) throw new Error('useGarage must be used inside <GarageProvider>');
  return context;
}
