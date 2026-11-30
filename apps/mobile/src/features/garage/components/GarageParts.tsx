import { formatBDT, ownerPayout, responseDeadline, type RequestStatus } from '@bairho/shared';
import { Image } from 'expo-image';
import { BadgeCheck, Motorbike, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, StatusBadge, type BadgeStatus } from '@/components/ui';
import { colors } from '@/theme';
import { formatShortDate, formatTime, minutesOfDay } from '@/utils/dates';

import type { GarageBike, GarageBikeStatus, OwnerRequest } from '../model';

export const REQUEST_BADGE: Record<RequestStatus, { status: BadgeStatus; label: string }> = {
  pending: { status: 'pending', label: 'Pending' },
  accepted: { status: 'confirmed', label: 'Accepted' },
  active: { status: 'active', label: 'On trip' },
  completed: { status: 'completed', label: 'Completed' },
  rejected: { status: 'rejected', label: 'Rejected' },
  expired: { status: 'cancelled', label: 'Expired' },
  cancelled: { status: 'cancelled', label: 'Cancelled by renter' },
};

export const BIKE_BADGE: Record<GarageBikeStatus, { status: BadgeStatus; label: string }> = {
  live: { status: 'available', label: 'Live' },
  paused: { status: 'maintenance', label: 'Paused' },
  pending: { status: 'pending', label: 'Pending approval' },
};

/** "Thu 3 Dec, 10:00 AM → Sat 5 Dec, 10:00 AM" */
export function rangeText(pickupAt: Date, returnAt: Date): string {
  const time = (date: Date) => formatTime(minutesOfDay(date));
  const sameDay = pickupAt.toDateString() === returnAt.toDateString();
  return `${formatShortDate(pickupAt)}, ${time(pickupAt)} → ${sameDay ? time(returnAt) : `${formatShortDate(returnAt)}, ${time(returnAt)}`}`;
}

/** "Answer within 9 h" / "Answer within 40 min" */
export function timeLeftText(request: OwnerRequest, now: Date): string {
  const minutes = Math.max(0, Math.round((responseDeadline(request).getTime() - now.getTime()) / 60000));
  return minutes >= 60 ? `Answer within ${Math.floor(minutes / 60)} h` : `Answer within ${minutes} min`;
}

export function BikeThumb({ uri, size = 64 }: { uri?: string; size?: number }) {
  return (
    <View className="overflow-hidden rounded-md bg-surface-elevated" style={{ width: size, height: size * 0.8 }}>
      {uri ? (
        <Image source={{ uri }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Motorbike size={22} color={colors.content.muted} />
        </View>
      )}
    </View>
  );
}

export function StatTile({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone?: 'success' | 'warning' }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="rounded-lg border border-line bg-surface-card p-4">
      <Icon size={18} color={tone === 'success' ? colors.success.DEFAULT : tone === 'warning' ? colors.warning.DEFAULT : colors.accent.DEFAULT} />
      <AppText variant="section" weight="extrabold" className="mt-2" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="caption" className="mt-0.5" numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}

export function RequestCard({
  request,
  bike,
  status,
  now,
  commissionRate,
  onPress,
}: {
  request: OwnerRequest;
  bike: GarageBike | undefined;
  status: RequestStatus;
  now: Date;
  commissionRate: number;
  onPress: () => void;
}) {
  const badge = REQUEST_BADGE[status];
  const title = bike?.title ?? 'Bike';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${request.renterName}, ${title}, ${badge.label}, ${rangeText(request.pickupAt, request.returnAt)}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className="rounded-lg border border-line bg-surface-card p-3">
      <View className="flex-row">
        <BikeThumb uri={bike?.imageUrl} />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <AppText variant="cardTitle" numberOfLines={1} className="flex-1">
              {request.renterName}
            </AppText>
            {request.renterVerified ? <BadgeCheck size={16} color={colors.success.DEFAULT} /> : null}
          </View>
          <AppText variant="caption" numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="caption" className="mt-0.5" numberOfLines={2}>
            {rangeText(request.pickupAt, request.returnAt)}
          </AppText>
        </View>
      </View>
      <View className="mt-3 flex-row items-center justify-between">
        <StatusBadge status={badge.status} label={badge.label} />
        <AppText variant="bodySm" weight="bold">
          You earn {formatBDT(ownerPayout(request.quote.rentalCharge, commissionRate))}
        </AppText>
      </View>
      {status === 'pending' ? (
        <AppText variant="caption" tone="warning" className="mt-2">
          {timeLeftText(request, now)}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export function GarageBikeCard({ bike, onPress }: { bike: GarageBike; onPress: () => void }) {
  const badge = BIKE_BADGE[bike.status];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${bike.title}, ${badge.label}, ${formatBDT(bike.pricing.day)} per day`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className="flex-row items-center rounded-lg border border-line bg-surface-card p-3">
      <BikeThumb uri={bike.imageUrl} size={80} />
      <View className="ml-3 flex-1">
        <View className="flex-row items-start justify-between">
          <AppText variant="cardTitle" numberOfLines={1} className="mr-2 flex-1">
            {bike.title}
          </AppText>
          {bike.source === 'sample' ? (
            <AppText variant="caption" tone="muted">
              Sample
            </AppText>
          ) : null}
        </View>
        <AppText variant="caption" numberOfLines={1}>
          {bike.areaLabel}
        </AppText>
        <View className="mt-2 flex-row items-center justify-between">
          <StatusBadge status={badge.status} label={badge.label} />
          <AppText variant="bodySm" weight="bold">
            {formatBDT(bike.pricing.day)}/day
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
