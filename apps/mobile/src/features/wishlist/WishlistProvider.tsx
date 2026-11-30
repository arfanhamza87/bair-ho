import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

/** Device-local wishlist of bike ids (synced to the account in a later milestone). */
export const WISHLIST_STORAGE_KEY = 'bairho.wishlist.v1';

interface WishlistState {
  ids: string[];
  has: (bikeId: string) => boolean;
  toggle: (bikeId: string) => void;
}

const WishlistContext = createContext<WishlistState | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(WISHLIST_STORAGE_KEY)
      .then((saved) => {
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        if (Array.isArray(parsed)) setIds(parsed.filter((id): id is string => typeof id === 'string'));
      })
      .catch(() => undefined);
  }, []);

  const value: WishlistState = {
    ids,
    has: (bikeId) => ids.includes(bikeId),
    toggle: (bikeId) =>
      setIds((current) => {
        const next = current.includes(bikeId)
          ? current.filter((id) => id !== bikeId)
          : [...current, bikeId];
        AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
        return next;
      }),
  };

  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export function useWishlist(): WishlistState {
  const context = use(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return context;
}
