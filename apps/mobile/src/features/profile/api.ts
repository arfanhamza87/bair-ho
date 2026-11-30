import type { Profile, UpdateProfileInput } from '@bairho/shared';

import { supabase } from '@/lib/supabase';

export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

/** Only columns users are allowed to change (enforced again by DB column grants). */
export async function updateMyProfile(userId: string, input: UpdateProfileInput): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name: input.full_name })
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}
