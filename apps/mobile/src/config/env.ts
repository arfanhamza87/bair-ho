import { z } from 'zod';

/**
 * Validated, typed access to environment variables.
 *
 * Rules:
 * - Only `EXPO_PUBLIC_*` variables are available in the app, and they are embedded in
 *   the app bundle, so they are PUBLIC. Never put secrets (e.g. the Supabase
 *   service-role key) here.
 * - Expo only inlines variables accessed as `process.env.EXPO_PUBLIC_X` literally,
 *   so each one is listed explicitly below.
 * - Supabase values are optional until Milestone 1 connects the backend.
 */
const envSchema = z.object({
  EXPO_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  EXPO_PUBLIC_SUPABASE_URL: z.url().optional(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(raw: Record<string, string | undefined>): Env {
  // Treat empty strings (e.g. `KEY=` in .env) as "not set".
  const cleaned = Object.fromEntries(
    Object.entries(raw).filter(([, value]) => value !== undefined && value !== ''),
  );
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}\nCheck apps/mobile/.env`);
  }
  return result.data;
}

export const env = parseEnv({
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
});

export const isDev = env.EXPO_PUBLIC_APP_ENV === 'development';
