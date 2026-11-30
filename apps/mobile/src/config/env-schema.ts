import { z } from 'zod';

/**
 * Environment variable rules (pure, no side effects, so tests can import it).
 *
 * Only `EXPO_PUBLIC_*` variables reach the app, and they are embedded in the bundle,
 * so they are PUBLIC. The Supabase *publishable* key is designed to be public;
 * the *secret* / service-role key must NEVER appear here.
 */
export const envSchema = z.object({
  EXPO_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  EXPO_PUBLIC_SUPABASE_URL: z.url({ message: 'must be your Supabase project URL' }),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string({ message: 'is missing' })
    .min(1, 'is missing')
    .refine((key) => !key.startsWith('sb_secret_'), {
      message: 'is a SECRET key. Use the publishable key (sb_publishable_...) instead',
    }),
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
    throw new Error(
      `Invalid environment configuration:\n${details}\n` +
        'Copy apps/mobile/.env.example to apps/mobile/.env, fill it in, then restart Expo.',
    );
  }
  return result.data;
}
