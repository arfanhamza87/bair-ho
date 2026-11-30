import type { UpdateProfileInput } from '@bairho/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';

import { fetchMyProfile, updateMyProfile } from './api';

export const profileKeys = {
  mine: (userId: string | undefined) => ['profile', userId] as const,
};

export function useMyProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;
  return useQuery({
    queryKey: profileKeys.mine(userId),
    queryFn: () => fetchMyProfile(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpdateMyProfile() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const userId = session?.user.id;
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => {
      if (!userId) throw new Error('You need to be signed in to update your profile.');
      return updateMyProfile(userId, input);
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKeys.mine(profile.id), profile);
    },
  });
}
