import { supabase } from '@/lib/supabase';

/** Sends a 6-digit SMS code. `phone` must be E.164 (+8801XXXXXXXXX). Creates the user on first use. */
export async function sendOtp(phone: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw error;
}

/** Verifies the SMS code; on success Supabase stores the session and AuthProvider updates. */
export async function verifyOtp(phone: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
