import { formatBDPhone } from '@bairho/shared';
import { router } from 'expo-router';
import { ChevronRight, LogOut, ShieldCheck, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, ConfirmationModal, Screen, SecondaryButton, StatusBadge, type BadgeStatus } from '@/components/ui';
import { signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useMyProfile } from '@/features/profile/hooks';
import { displayStatus, type DisplayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';
import { colors } from '@/theme';

const VERIFICATION_BADGE: Record<DisplayStatus, { status: BadgeStatus; label: string }> = {
  not_started: { status: 'cancelled', label: 'Not verified' },
  in_progress: { status: 'pending', label: 'In progress' },
  pending: { status: 'pending', label: 'Pending' },
  verified: { status: 'verified', label: 'Verified' },
  rejected: { status: 'rejected', label: 'Rejected' },
};

export default function ProfileScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const verification = useVerification();
  const badge = VERIFICATION_BADGE[displayStatus(verification.state)];

  if (!session) {
    return (
      <Screen>
        <AppText variant="heading">Profile</AppText>
        <SignInPrompt
          icon={UserRound}
          title="Sign in to your account"
          message="Sign in with your mobile number to book bikes or list your own."
        />
      </Screen>
    );
  }

  const name = profile?.full_name ?? '';
  const phone = profile?.phone ?? session.user.phone ?? '';
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
    } catch {
      setError('Sign out failed. Check your connection and try again.');
      setSigningOut(false);
      setConfirmVisible(false);
    }
  }

  return (
    <Screen>
      <AppText variant="heading">Profile</AppText>

      <View className="mt-6 flex-row items-center rounded-lg border border-line bg-surface-card p-5">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="mr-4 h-16 w-16 items-center justify-center rounded-full bg-accent-strong">
          <AppText variant="heading">{initial}</AppText>
        </View>
        <View className="flex-1">
          <AppText variant="section" numberOfLines={1}>
            {name}
          </AppText>
          {phone ? (
            <AppText tone="secondary" className="mt-1">
              {formatBDPhone(phone)}
            </AppText>
          ) : null}
          {profile?.email ? (
            <AppText variant="bodySm" tone="secondary" className="mt-0.5" numberOfLines={1}>
              {profile.email}
            </AppText>
          ) : null}
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/verification')}
        accessibilityRole="button"
        accessibilityLabel={`Identity verification: ${badge.label}`}
        className="mt-4 flex-row items-center rounded-lg border border-line bg-surface-card p-4">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-elevated">
          <ShieldCheck size={20} color={colors.content.secondary} />
        </View>
        <View className="ml-3 flex-1">
          <AppText variant="cardTitle">Identity verification</AppText>
          <AppText variant="caption">NID, driving licence and selfie</AppText>
        </View>
        <StatusBadge status={badge.status} label={badge.label} className="mr-2" />
        <ChevronRight size={18} color={colors.content.muted} />
      </Pressable>

      <View className="mt-auto pt-8">
        {error ? (
          <AppText variant="bodySm" tone="danger" className="mb-3 text-center">
            {error}
          </AppText>
        ) : null}
        <SecondaryButton label="Sign out" leftIcon={LogOut} onPress={() => setConfirmVisible(true)} />
      </View>

      <ConfirmationModal
        visible={confirmVisible}
        icon={LogOut}
        title="Sign out?"
        message="You will need your phone number and a new code to sign in again."
        confirmLabel="Sign out"
        destructive
        loading={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => setConfirmVisible(false)}
      />
    </Screen>
  );
}
