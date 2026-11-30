import { parseEnv } from './env-schema';

// Expo only inlines variables accessed as `process.env.EXPO_PUBLIC_X` literally,
// so each one is listed explicitly.
export const env = parseEnv({
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

export const isDev = env.EXPO_PUBLIC_APP_ENV === 'development';
