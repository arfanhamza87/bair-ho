import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

/** Device-local: the area the user browses in (null = anywhere in Bangladesh). */
const STORAGE_KEY = 'bairho.location.area.v1';

interface LocationState {
  areaId: string | null;
  setAreaId: (areaId: string | null) => void;
}

const LocationContext = createContext<LocationState | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [areaId, setAreaIdState] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) setAreaIdState(saved);
      })
      .catch(() => undefined);
  }, []);

  const value: LocationState = {
    areaId,
    setAreaId: (next) => {
      setAreaIdState(next);
      const write = next ? AsyncStorage.setItem(STORAGE_KEY, next) : AsyncStorage.removeItem(STORAGE_KEY);
      write.catch(() => undefined);
    },
  };

  return <LocationContext value={value}>{children}</LocationContext>;
}

export function useLocation(): LocationState {
  const context = use(LocationContext);
  if (!context) throw new Error('useLocation must be used inside <LocationProvider>');
  return context;
}
