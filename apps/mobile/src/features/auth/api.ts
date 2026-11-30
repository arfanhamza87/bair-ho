import { supabase } from '@/lib/supabase';

/**
 * Sends a 6-digit SMS code. `phone` must be E.164 (+8801XXXXXXXXX).
 * With `createUser: false` (Log in), unknown numbers fail with `otp_disabled`
 * and no SMS is sent. With `createUser: true` (Create account), a new account is
 * created on first verification.
 */
export async function sendOtp(phone: string, { createUser }: { createUser: boolean }): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    phone,
    options: { shouldCreateUser: createUser },
  });
  if (error) throw error;
}

/** Verifies the SMS code and returns the signed-in user's id. */
export async function verifyOtp(phone: string, token: string): Promise<string> {
  const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw error;
  if (!data.user) throw new Error('Verification succeeded but no user was returned.');
  return data.user.id;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
