import { router } from 'expo-router';
import {
  Bell,
  CalendarCheck,
  CalendarX,
  Clock,
  MessageSquareText,
  Motorbike,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { CustomHeader } from '@/components/navigation';
import { AppText, EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBikes } from '@/features/bikes/hooks';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { deriveNotifications, type AppNotification, type NotificationKind } from '@/features/notifications/derive';
import { useVerification } from '@/features/verification/VerificationProvider';
import { colors } from '@/theme';
import { bikeName } from '@/types/bike';
import { formatDateTime } from '@/utils/dates';

const ICON: Record<NotificationKind, { icon: LucideIcon; color: string }> = {
  booking_confirmed: { icon: CalendarCheck, color: colors.info.DEFAULT },
  pickup_soon: { icon: Clock, color: colors.warning.DEFAULT },
  trip_started: { icon: Motorbike, color: colors.accent.DEFAULT },
  review_request: { icon: MessageSquareText, color: colors.accent.DEFAULT },
  booking_cancelled: { icon: CalendarX, color: colors.content.secondary },
  verification_submitted: { icon: ShieldCheck, color: colors.warning.DEFAULT },
  verification_approved: { icon: ShieldCheck, color: colors.success.DEFAULT },
  verification_rejected: { icon: ShieldAlert, color: colors.danger.DEFAULT },
};

function open(item: AppNotification) {
  if (item.kind === 'review_request' && item.bookingId) {
    router.push({ pathname: '/reviews/write', params: { bookingId: item.bookingId } });
  } else if (item.bookingId) {
    router.push({ pathname: '/my-bookings/[id]', params: { id: item.bookingId } });
  } else {
    router.push('/verification');
  }
}

export default function NotificationsScreen() {
  const { bookings, reviews, ready } = useMyBookings();
  const verification = useVerification();
  const bikes = useBikes();
  const header = <CustomHeader title="Notifications" showBack />;
  if (bikes.isError) return <ErrorScreen header={header} onRetry={() => bikes.refetch()} />;
  if (bikes.isLoading || !ready) return <LoadingScreen header={header} />;
  const nameOf = (bikeId: string) => {
    const bike = bikes.data?.find((item) => item.id === bikeId);
    return bike ? bikeName(bike) : 'your bike';
  };
  const items = deriveNotifications(bookings, reviews, verification.state, nameOf, new Date());

  return (
    <Screen>
      <CustomHeader title="Notifications" showBack />
      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          message="Booking updates and verification results will appear here."
        />
      ) : (
        <View className="gap-2">
          {items.map((item) => {
            const { icon: Icon, color } = ICON[item.kind];
            return (
              <Pressable
                key={item.id}
                onPress={() => open(item)}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}. ${item.message}. ${formatDateTime(new Date(item.at))}`}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                className="flex-row items-start rounded-lg border border-line bg-surface-card p-3">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-elevated">
                  <Icon size={18} color={color} />
                </View>
                <View className="ml-3 flex-1">
                  <AppText variant="cardTitle">{item.title}</AppText>
                  <AppText variant="bodySm" tone="secondary" className="mt-0.5">
                    {item.message}
                  </AppText>
                  <AppText variant="caption" tone="muted" className="mt-1">
                    {formatDateTime(new Date(item.at))}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
