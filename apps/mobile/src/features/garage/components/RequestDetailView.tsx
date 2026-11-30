import { formatBDT, ownerPayout, platformCommission, type RequestStatus } from '@bairho/shared';
import { CalendarCheck, Check, Clock, MapPin, ShieldAlert, Truck, UserRound, X } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, BottomSheet, Button, CustomInput, FilterChip, PrimaryButton, StatusBadge } from '@/components/ui';
import { PERIOD_LABEL, SummaryRow } from '@/features/booking/components/BookingParts';
import { colors } from '@/theme';
import { formatDateTime, formatDuration } from '@/utils/dates';

import type { GarageBike, OwnerRequest } from '../model';
import { BikeThumb, REQUEST_BADGE, timeLeftText } from './GarageParts';

export const REJECT_REASONS = [
  'Bike not available on these dates',
  'Bike needs servicing',
  'I need the bike myself',
  'Other',
] as const;

export interface RequestDetailViewProps {
  request: OwnerRequest;
  bike: GarageBike | undefined;
  status: RequestStatus;
  now: Date;
  commissionRate: number;
  /** Why Accept is not possible (overlap / blocked day). */
  acceptBlocker: string | null;
  onAccept: () => void;
  onReject: (reason: string) => void;
  onBack: () => void;
}

const Divider = () => <View className="border-t border-line" />;

export function RequestDetailView({ request, bike, status, now, commissionRate, acceptBlocker, onAccept, onReject, onBack }: RequestDetailViewProps) {
  const insets = useSafeAreaInsets();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [otherReason, setOtherReason] = useState('');
  const badge = REQUEST_BADGE[status];
  const rental = request.quote.rentalCharge;
  const finalReason = reason === 'Other' ? otherReason.trim() : reason;

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: (status === 'pending' ? 170 : 32) + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Booking request" subtitle={request.id.toUpperCase()} showBack onBack={onBack} />

        <View className="flex-row items-center rounded-lg border border-line bg-surface-card p-3">
          <BikeThumb uri={bike?.imageUrl} size={72} />
          <View className="ml-3 flex-1">
            <AppText variant="cardTitle" numberOfLines={1}>
              {bike?.title ?? 'Bike'}
            </AppText>
            <AppText variant="caption">{bike?.areaLabel}</AppText>
            <StatusBadge status={badge.status} label={badge.label} className="mt-2" />
          </View>
        </View>

        {status === 'pending' ? (
          <View className="mt-3 flex-row items-center rounded-lg border border-warning/40 bg-warning-soft p-3">
            <Clock size={16} color={colors.warning.DEFAULT} />
            <AppText variant="bodySm" weight="semibold" tone="warning" className="ml-2 flex-1">
              {timeLeftText(request, now)}, or it expires and the renter is refunded.
            </AppText>
          </View>
        ) : null}
        {status === 'rejected' && request.rejectReason ? (
          <AppText variant="bodySm" tone="secondary" className="mt-3">
            You rejected this request: {request.rejectReason}
          </AppText>
        ) : null}
        {status === 'cancelled' && request.cancelledAt ? (
          <AppText variant="bodySm" tone="secondary" className="mt-3">
            The renter cancelled on {formatDateTime(request.cancelledAt)}.
          </AppText>
        ) : null}

        <View className="mt-5 rounded-lg border border-line bg-surface-card px-4">
          <SummaryRow icon={UserRound} label="Renter" value={`${request.renterName}${request.renterVerified ? ' · NID and licence verified' : ' · verification pending'}`} />
          <Divider />
          <SummaryRow icon={Clock} label="Duration" value={`${PERIOD_LABEL[request.period]} · ${formatDuration(request.period, request.quote.units)}`} />
          <Divider />
          <SummaryRow icon={CalendarCheck} label="Pickup" value={formatDateTime(request.pickupAt)} />
          <Divider />
          <SummaryRow icon={CalendarCheck} label="Return" value={formatDateTime(request.returnAt)} />
          <Divider />
          <SummaryRow
            icon={request.delivery ? Truck : MapPin}
            label="Handover"
            value={request.delivery ? 'BairHo staff collect the bike from you and deliver it' : 'Renter picks up from your address'}
          />
        </View>

        {!request.renterVerified ? (
          <View className="mt-3 flex-row items-start">
            <ShieldAlert size={16} color={colors.warning.DEFAULT} />
            <AppText variant="caption" className="ml-2 flex-1">
              BairHo checks the renter&apos;s NID and licence in person at handover, so you can still accept.
            </AppText>
          </View>
        ) : null}

        <View className="mt-5 rounded-lg border border-line bg-surface-card p-4">
          <View className="flex-row justify-between py-1">
            <AppText variant="bodySm" tone="secondary">
              Rental value
            </AppText>
            <AppText variant="bodySm" weight="semibold">
              {formatBDT(rental)}
            </AppText>
          </View>
          <View className="flex-row justify-between py-1">
            <AppText variant="bodySm" tone="secondary">
              BairHo commission ({Math.round(commissionRate * 100)}%)
            </AppText>
            <AppText variant="bodySm" weight="semibold">
              −{formatBDT(platformCommission(rental, commissionRate))}
            </AppText>
          </View>
          <View className="mt-1 flex-row items-center justify-between border-t border-line pt-2">
            <AppText variant="cardTitle">You earn</AppText>
            <AppText variant="section" weight="extrabold" tone="success">
              {formatBDT(ownerPayout(rental, commissionRate))}
            </AppText>
          </View>
          <AppText variant="caption" className="mt-1">
            Helmets, delivery and the service fee go to BairHo; the renter&apos;s deposit is returned to them.
          </AppText>
        </View>
      </ScrollView>

      {status === 'pending' ? (
        <View className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
          {acceptBlocker ? (
            <AppText variant="caption" tone="danger" className="mb-2 text-center">
              {acceptBlocker}
            </AppText>
          ) : null}
          <PrimaryButton label="Accept request" leftIcon={Check} onPress={onAccept} disabled={Boolean(acceptBlocker)} />
          <Button variant="ghost" label="Reject" leftIcon={X} onPress={() => setRejecting(true)} className="mt-1" />
        </View>
      ) : null}

      <BottomSheet
        visible={rejecting}
        onClose={() => setRejecting(false)}
        title="Reject this request?"
        subtitle="The renter is told and fully refunded."
        footer={
          <View>
            <Button
              variant="destructive"
              label="Reject request"
              disabled={!finalReason}
              onPress={() => {
                if (!finalReason) return;
                setRejecting(false);
                onReject(finalReason);
              }}
            />
            <Button variant="ghost" label="Keep request" onPress={() => setRejecting(false)} className="mt-1" />
          </View>
        }>
        <AppText variant="bodySm" weight="semibold" tone="secondary">
          Reason
        </AppText>
        <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
          {REJECT_REASONS.map((item) => (
            <FilterChip key={item} label={item} selected={reason === item} onPress={() => setReason(item)} />
          ))}
        </View>
        {reason === 'Other' ? (
          <CustomInput label="Your reason" value={otherReason} onChangeText={setOtherReason} maxLength={120} className="mt-4" />
        ) : null}
      </BottomSheet>
    </View>
  );
}
