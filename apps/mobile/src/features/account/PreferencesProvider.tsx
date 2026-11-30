import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';

/** Per-account preferences kept on this device only (nothing is uploaded). */
export const preferencesStorageKey = (userId: string) => `bairho.preferences.v1.${userId}`;

export interface Preferences {
  /** Local file URI of the chosen profile photo (not uploaded yet). */
  photoUri: string | null;
  bookingUpdates: boolean;
  offers: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = { photoUri: null, bookingUpdates: true, offers: false };

interface PreferencesState {
  preferences: Preferences;
  update: (patch: Partial<Preferences>) => void;
}

const PreferencesContext = createContext<PreferencesState | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const owner = session?.user.id ?? 'guest';
  const [store, setStore] = useState({ owner, preferences: DEFAULT_PREFERENCES });

  if (store.owner !== owner) setStore({ owner, preferences: DEFAULT_PREFERENCES });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(preferencesStorageKey(owner))
      .then((saved) => {
        if (!active || !saved) return;
        setStore({ owner, preferences: { ...DEFAULT_PREFERENCES, ...(JSON.parse(saved) as Partial<Preferences>) } });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [owner]);

  const value: PreferencesState = {
    preferences: store.preferences,
    update: (patch) =>
      setStore((current) => {
        const preferences = { ...current.preferences, ...patch };
        AsyncStorage.setItem(preferencesStorageKey(current.owner), JSON.stringify(preferences)).catch(() => undefined);
        return { ...current, preferences };
      }),
  };

  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): PreferencesState {
  const context = use(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside <PreferencesProvider>');
  return context;
}
