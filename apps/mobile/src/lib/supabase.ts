import type { Database } from '@bairho/shared';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env } from '@/config/env';

import { LargeSecureStore } from './secure-storage';

/**
 * The app's single Supabase client. Uses the PUBLISHABLE key only: every request
 * runs as the signed-in user and is limited by Row-Level Security policies.
 */
export const supabase = createClient<Database>(
  env.EXPO_PUBLIC_SUPABASE_URL,
  env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      // Phones: encrypted storage (Keychain / Android Keystore). The web preview has no
      // secure store, so Supabase uses the browser's own storage there (its default).
      storage: Platform.OS === 'web' ? undefined : new LargeSecureStore(),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// Refresh tokens only while the app is in the foreground (Supabase guidance for
// React Native). Registered once, at module load.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
