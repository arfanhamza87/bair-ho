import { emptyListingDraft, type ListingDraft, type OwnerProfile } from '@bairho/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';

/** Saved per account on this device only (no upload or admin review yet). */
export const ownerStorageKey = (userId: string) => `bairho.owner.v1.${userId}`;

export type ListingStatus = 'pending';

export interface SubmittedListing {
  id: string;
  draft: ListingDraft;
  submittedAt: string;
  status: ListingStatus;
}

interface SavedData {
  owner: OwnerProfile | null;
  draft: ListingDraft | null;
  listings: SubmittedListing[];
}

const EMPTY: SavedData = { owner: null, draft: null, listings: [] };

interface OwnerState {
  ready: boolean;
  owner: OwnerProfile | null;
  draft: ListingDraft | null;
  listings: SubmittedListing[];
  saveOwner: (owner: OwnerProfile) => void;
  /** Starts a new draft unless one is already in progress. */
  startDraft: () => void;
  updateDraft: (patch: Partial<ListingDraft>) => void;
  discardDraft: () => void;
  /** Moves the draft into "pending approval" listings and returns the new listing id. */
  submitDraft: (now?: Date) => string | null;
}

const OwnerContext = createContext<OwnerState | null>(null);

function parse(saved: string | null): SavedData {
  if (!saved) return EMPTY;
  try {
    const value = JSON.parse(saved) as Partial<SavedData>;
    return {
      owner: value.owner ?? null,
      // Merge with an empty draft so drafts saved by older app versions get new fields.
      draft: value.draft ? { ...emptyListingDraft(), ...value.draft } : null,
      listings: Array.isArray(value.listings) ? value.listings : [],
    };
  } catch {
    return EMPTY;
  }
}

/** "LS-261201-4821": listing reference shown to the owner. */
function listingId(now: Date): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `LS-${yy}${mm}${dd}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
}

export function OwnerProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const account = session?.user.id ?? 'guest';
  const [store, setStore] = useState<{ account: string; data: SavedData; ready: boolean }>({
    account,
    data: EMPTY,
    ready: false,
  });

  if (store.account !== account) setStore({ account, data: EMPTY, ready: false });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(ownerStorageKey(account))
      .catch(() => null)
      .then((saved) => {
        if (active) setStore({ account, data: parse(saved), ready: true });
      });
    return () => {
      active = false;
    };
  }, [account]);

  function save(change: (data: SavedData) => SavedData) {
    setStore((current) => {
      const data = change(current.data);
      AsyncStorage.setItem(ownerStorageKey(current.account), JSON.stringify(data)).catch(() => undefined);
      return { ...current, data };
    });
  }

  const value: OwnerState = {
    ready: store.ready,
    owner: store.data.owner,
    draft: store.data.draft,
    listings: store.data.listings,
    saveOwner: (owner) => save((data) => ({ ...data, owner })),
    startDraft: () => save((data) => (data.draft ? data : { ...data, draft: emptyListingDraft() })),
    updateDraft: (patch) => save((data) => ({ ...data, draft: { ...(data.draft ?? emptyListingDraft()), ...patch } })),
    discardDraft: () => save((data) => ({ ...data, draft: null })),
    submitDraft: (now = new Date()) => {
      const draft = store.data.draft;
      if (!draft) return null;
      const id = listingId(now);
      save((data) => ({
        ...data,
        draft: null,
        listings: [{ id, draft, submittedAt: now.toISOString(), status: 'pending' }, ...data.listings],
      }));
      return id;
    },
  };

  return <OwnerContext value={value}>{children}</OwnerContext>;
}

export function useOwner(): OwnerState {
  const context = use(OwnerContext);
  if (!context) throw new Error('useOwner must be used inside <OwnerProvider>');
  return context;
}
