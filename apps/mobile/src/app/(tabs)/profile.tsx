import { formatBDPhone } from '@bairho/shared';
import { router } from 'expo-router';
import {
  Bell,
  CalendarDays,
  Heart,
  LifeBuoy,
  LogOut,
  MessageSquareText,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  AppText,
  Avatar,
  ConfirmationModal,
  MenuGroup,
  MenuRow,
  Screen,
  StatusBadge,
  type BadgeStatus,
} from '@/components/ui';
import { usePreferences } from '@/features/account/PreferencesProvider';
import { signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { bookingsForTab, canReview } from '@/features/my-bookings/model';
import { useMyProfile } from '@/features/profile/hooks';
import { displayStatus, type DisplayStatus } from '@/features/verification/model';
import { useVerification } from '@/features/verification/VerificationProvider';
import { useWishlist } from '@/features/wishlist/WishlistProvider';

const VERIFICATION_BADGE: Record<DisplayStatus, { status: BadgeStatus; label: string }> = {
  not_started: { status: 'cancelled', label: 'Not verified' },
  in_progress: { status: 'pending', label: 'In progress' },
  pending: { status: 'pending', label: 'Pending' },
  verified: { status: 'verified', label: 'Verified' },
  rejected: { status: 'rejected', label: 'Rejected' },
};

function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <AppText variant="bodySm" weight="semibold" tone="secondary">
      {value}
    </AppText>
  );
}

export default function ProfileScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const { preferences } = usePreferences();
  const verification = useVerification();
  const wishlist = useWishlist();
  const { bookings, reviews } = useMyBookings();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const badge = VERIFICATION_BADGE[displayStatus(verification.state)];
  const name = profile?.full_name ?? '';
  const phone = profile?.phone ?? session.user.phone ?? '';
  const now = new Date();
  const upcoming = bookingsForTab(bookings, 'upcoming', now).length + bookingsForTab(bookings, 'active', now).length;
  const toReview = bookings.filter((booking) => canReview(booking, reviews, now)).length;

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
    } catch {
      setError('Log out failed. Check your connection and try again.');
      setSigningOut(false);
      setConfirmVisible(false);
    }
  }

  return (
    <Screen>
      <AppText variant="heading">Profile</AppText>

      <Pressable
        onPress={() => router.push('/personal-info')}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${badge.label}. Edit profile`}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        className="mt-5 flex-row items-center rounded-lg border border-line bg-surface-card p-4">
        <Avatar name={name} uri={preferences.photoUri ?? undefined} size={64} />
        <View className="ml-4 flex-1">
          <AppText variant="section" numberOfLines={1}>
            {name}
          </AppText>
          {phone ? (
            <AppText variant="bodySm" tone="secondary" className="mt-0.5">
              {formatBDPhone(phone)}
            </AppText>
          ) : null}
          {profile?.email ? (
            <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
              {profile.email}
            </AppText>
          ) : null}
          <View className="mt-2 flex-row items-center">
            <StatusBadge status={badge.status} label={badge.label} />
            <AppText variant="caption" tone="accent" weight="semibold" className="ml-auto">
              Edit profile
            </AppText>
          </View>
        </View>
      </Pressable>

      <MenuGroup title="Activity" className="mt-6">
        <MenuRow icon={CalendarDays} label="My bookings" trailing={<Count value={upcoming} />} onPress={() => router.navigate('/bookings')} />
        <MenuRow icon={Heart} label="Wishlist" trailing={<Count value={wishlist.ids.length} />} onPress={() => router.push('/wishlist')} />
        <MenuRow
          icon={MessageSquareText}
          label="My reviews"
          description={toReview > 0 ? `${toReview} waiting for your review` : undefined}
          onPress={() => router.push('/reviews')}
        />
        <MenuRow icon={Bell} label="Notifications" onPress={() => router.push('/notifications')} />
      </MenuGroup>

      <MenuGroup title="Account" className="mt-6">
        <MenuRow
          icon={UserRound}
          label="Personal information"
          description="Name, email and photo"
          onPress={() => router.push('/personal-info')}
        />
        <MenuRow
          icon={ShieldCheck}
          label="Document verification"
          description="NID, driving licence and selfie"
          accessibilityLabel={`Document verification: ${badge.label}`}
          trailing={<StatusBadge status={badge.status} label={badge.label} />}
          onPress={() => router.push('/verification')}
        />
      </MenuGroup>

      <MenuGroup title="App" className="mt-6">
        <MenuRow icon={Settings} label="Settings" onPress={() => router.push('/settings')} />
        <MenuRow icon={LifeBuoy} label="Help and support" onPress={() => router.push('/help')} />
        <MenuRow icon={LogOut} label="Log out" destructive hideChevron onPress={() => setConfirmVisible(true)} />
      </MenuGroup>

      {error ? (
        <AppText variant="bodySm" tone="danger" className="mt-3 text-center">
          {error}
        </AppText>
      ) : null}

      <ConfirmationModal
        visible={confirmVisible}
        icon={LogOut}
        title="Log out?"
        message="You will need your phone number and a new code to sign in again."
        confirmLabel="Log out"
        destructive
        loading={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => setConfirmVisible(false)}
      />
    </Screen>
  );
}
