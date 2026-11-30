import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';

import { getAuthErrorMessage } from '@/features/auth/errors';

describe('getAuthErrorMessage', () => {
  it('explains wrong or expired codes', () => {
    const error = new AuthApiError('Token has expired or is invalid', 403, 'otp_expired');
    expect(getAuthErrorMessage(error)).toMatch(/wrong or has expired/);
  });

  it('explains that a number has no account (log in with unknown number)', () => {
    const error = new AuthApiError('Signups not allowed for otp', 422, 'otp_disabled');
    expect(getAuthErrorMessage(error)).toMatch(/No BairHo account uses this number/);
  });

  it('explains rate limiting', () => {
    expect(getAuthErrorMessage(new AuthApiError('x', 429, 'over_sms_send_rate_limit'))).toMatch(
      /Too many attempts/,
    );
    expect(getAuthErrorMessage(new AuthApiError('x', 429, undefined))).toMatch(/Too many attempts/);
  });

  it('explains network failures', () => {
    expect(getAuthErrorMessage(new AuthRetryableFetchError('Failed to fetch', 0))).toMatch(
      /No internet connection/,
    );
  });

  it('falls back to a generic message', () => {
    expect(getAuthErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});
