import { parseEnv } from '@/config/env-schema';

const valid = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://abcd.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc123',
};

describe('parseEnv', () => {
  it('accepts valid values and defaults APP_ENV to development', () => {
    expect(parseEnv(valid)).toEqual({ ...valid, EXPO_PUBLIC_APP_ENV: 'development' });
  });

  it('requires the Supabase URL and key, treating empty strings as missing', () => {
    expect(() => parseEnv({ EXPO_PUBLIC_SUPABASE_URL: '' })).toThrow(/EXPO_PUBLIC_SUPABASE_URL/);
    expect(() => parseEnv({ EXPO_PUBLIC_SUPABASE_URL: valid.EXPO_PUBLIC_SUPABASE_URL })).toThrow(
      /EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/,
    );
  });

  it('rejects an invalid URL', () => {
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_URL: 'not-a-url' })).toThrow(
      /EXPO_PUBLIC_SUPABASE_URL/,
    );
  });

  it('refuses a secret key in the app', () => {
    expect(() =>
      parseEnv({ ...valid, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_xyz' }),
    ).toThrow(/SECRET key/);
  });

  it('rejects an unknown app environment', () => {
    expect(() => parseEnv({ ...valid, EXPO_PUBLIC_APP_ENV: 'prod' })).toThrow(
      /EXPO_PUBLIC_APP_ENV/,
    );
  });
});
