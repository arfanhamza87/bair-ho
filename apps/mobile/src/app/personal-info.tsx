import { useState } from 'react';

import { usePreferences } from '@/features/account/PreferencesProvider';
import { useAuth } from '@/features/auth/AuthProvider';
import { PersonalInfoView } from '@/features/profile/components/PersonalInfoView';
import { useMyProfile, useUpdateMyProfile } from '@/features/profile/hooks';
import { pickDocumentImage } from '@/features/verification/pick-image';

export default function PersonalInfoScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const update = useUpdateMyProfile();
  const { preferences, update: updatePreferences } = usePreferences();
  const [photoError, setPhotoError] = useState<string | null>(null);

  return (
    <PersonalInfoView
      // Re-create the form when the saved profile arrives or changes.
      key={`${profile?.full_name ?? ''}|${profile?.email ?? ''}`}
      fullName={profile?.full_name ?? ''}
      email={profile?.email ?? null}
      phone={profile?.phone ?? session?.user.phone ?? ''}
      photoUri={preferences.photoUri}
      saving={update.isPending}
      saveError={update.isError ? 'Could not save. Check your connection and try again.' : null}
      saved={update.isSuccess}
      // Real save to the account (Supabase profiles table, own row only via RLS).
      onSave={(input) => update.mutate(input)}
      onChangePhoto={async () => {
        setPhotoError(null);
        try {
          const uri = await pickDocumentImage('library', { selfie: true });
          if (uri) updatePreferences({ photoUri: uri });
        } catch (error) {
          setPhotoError(error instanceof Error ? error.message : 'Could not open your photos.');
        }
      }}
      onRemovePhoto={() => updatePreferences({ photoUri: null })}
      photoError={photoError}
    />
  );
}
