import { router } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { OwnerRegistrationView } from '@/features/listing/components/OwnerRegistrationView';
import { useOwner } from '@/features/listing/OwnerProvider';
import { useMyProfile } from '@/features/profile/hooks';

export default function OwnerRegistrationScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const { owner, saveOwner, startDraft } = useOwner();

  return (
    <OwnerRegistrationView
      // Re-create the form once the account name has loaded.
      key={profile?.full_name ?? ''}
      initial={{
        fullName: owner?.fullName ?? profile?.full_name ?? '',
        ownerType: owner?.ownerType ?? 'individual',
        address: owner?.address ?? '',
        shopName: owner?.shopName ?? '',
        tradeLicence: owner?.tradeLicence ?? '',
        about: owner?.about ?? '',
      }}
      phone={profile?.phone ?? session?.user.phone ?? ''}
      onSubmit={(details) => {
        saveOwner(details);
        startDraft();
        router.replace({ pathname: '/list/[step]', params: { step: 'category' } });
      }}
    />
  );
}
