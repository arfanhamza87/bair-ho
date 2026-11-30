import { parseEnv } from '@/config/env';

describe('parseEnv', () => {
  it('defaults to development with no Supabase values', () => {
    expect(parseEnv({})).toEqual({ EXPO_PUBLIC_APP_ENV: 'development' });
  });

  it('treats empty strings as unset', () => {
    expect(parseEnv({ EXPO_PUBLIC_SUPABASE_URL: '' })).toEqual({
      EXPO_PUBLIC_APP_ENV: 'development',
    });
  });

  it('accepts valid values', () => {
    const env = parseEnv({
      EXPO_PUBLIC_APP_ENV: 'staging',
      EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      EXPO_PUBLIC_SUPABASE_ANON_KEY: 'public-anon-key',
    });
    expect(env.EXPO_PUBLIC_APP_ENV).toBe('staging');
  });

  it('rejects an invalid URL with a readable message', () => {
    expect(() => parseEnv({ EXPO_PUBLIC_SUPABASE_URL: 'not-a-url' })).toThrow(
      /EXPO_PUBLIC_SUPABASE_URL/,
    );
  });

  it('rejects an unknown app environment', () => {
    expect(() => parseEnv({ EXPO_PUBLIC_APP_ENV: 'prod' })).toThrow(/EXPO_PUBLIC_APP_ENV/);
  });
});
