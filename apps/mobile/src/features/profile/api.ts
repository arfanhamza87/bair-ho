import type { Profile, UpdateProfileInput } from '@bairho/shared';

import { supabase } from '@/lib/supabase';

export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Updates only the fields provided. Only columns users are allowed to change
 * (enforced again by DB column grants).
 */
export async function updateMyProfile(userId: string, input: UpdateProfileInput): Promise<Profile> {
  const patch: { full_name?: string; email?: string | null } = {};
  if (input.full_name !== undefined) patch.full_name = input.full_name;
  if (input.email !== undefined) patch.email = input.email;

  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

/**
 * After a "Create account" verification: saves the registration details, but only
 * into fields that are still empty, so an existing account is never overwritten.
 */
export async function applyRegistrationDetails(
  userId: string,
  details: { full_name: string; email: string | null },
): Promise<{ profile: Profile; isExistingAccount: boolean }> {
  const current = await fetchMyProfile(userId);
  const isExistingAccount = Boolean(current?.full_name?.trim());

  const patch: UpdateProfileInput = {};
  if (!isExistingAccount) patch.full_name = details.full_name;
  if (details.email && !current?.email) patch.email = details.email;

  if (Object.keys(patch).length === 0 && current) {
    return { profile: current, isExistingAccount };
  }
  const profile = await updateMyProfile(userId, patch);
  return { profile, isExistingAccount };
}
