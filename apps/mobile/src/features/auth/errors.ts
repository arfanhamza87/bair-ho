import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

/** Turns Supabase Auth errors into short, actionable messages for users. */
export function getAuthErrorMessage(error: unknown): string {
  if (isAuthRetryableFetchError(error)) {
    return 'No internet connection. Check your network and try again.';
  }
  if (isAuthError(error)) {
    switch (error.code) {
      case 'otp_disabled':
        return 'No BairHo account uses this number yet. Create an account to continue.';
      case 'otp_expired':
        return 'That code is wrong or has expired. Check the SMS or request a new code.';
      case 'over_sms_send_rate_limit':
      case 'over_request_rate_limit':
        return 'Too many attempts. Please wait a minute and try again.';
      case 'sms_send_failed':
        return 'We could not send the SMS. Please try again shortly.';
      case 'phone_provider_disabled':
      case 'signup_disabled':
        return 'Phone sign-in is not available right now. Please try again later.';
      case 'validation_failed':
        return 'That phone number or code is not valid.';
      default:
        if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    }
  }
  return 'Something went wrong. Please try again.';
}
