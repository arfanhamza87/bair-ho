import { formatBDT } from '@bairho/shared';
import { Check, ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import { bikeName, type Bike } from '@/types/bike';
import { formatDateTime } from '@/utils/dates';

import type { ConfirmedBooking } from '../BookingDraftProvider';

export interface BookingSuccessViewProps {
  bike: Bike;
  booking: ConfirmedBooking;
  onDone: () => void;
  onViewBooking: () => void;
}

export function BookingSuccessView({ bike, booking, onDone, onViewBooking }: BookingSuccessViewProps) {
  const { draft, quote, reference, agreementAcceptedAt } = booking;
  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface px-5">
      <View className="flex-1 items-center justify-center">
        <View className="h-28 w-28 items-center justify-center rounded-full border border-success bg-success-soft">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-success">
            <Check size={36} color={colors.content.DEFAULT} strokeWidth={3} />
          </View>
        </View>

        <AppText variant="heading" className="mt-8 text-center" accessibilityLiveRegion="polite">
          Booking confirmed
        </AppText>
        <AppText tone="secondary" className="mt-2 text-center">
          {bikeName(bike)}
        </AppText>

        <View
          accessible
          accessibilityLabel={`Booking reference ${reference.split('').join(' ')}`}
          className="mt-6 items-center rounded-lg border border-line bg-surface-card px-6 py-4">
          <AppText variant="overline" tone="muted">
            Booking reference
          </AppText>
          <AppText variant="section" weight="extrabold" className="mt-1 tracking-widest">
            {reference}
          </AppText>
        </View>

        <View
          accessible
          accessibilityLabel={`Safety agreement accepted on ${formatDateTime(agreementAcceptedAt)}`}
          className="mt-4 w-full flex-row items-center rounded-lg border border-success/40 bg-success-soft p-3">
          <ShieldCheck size={18} color={colors.success.DEFAULT} />
          <View className="ml-3 flex-1">
            <AppText variant="bodySm" weight="bold" tone="success">
              Safety agreement accepted
            </AppText>
            <AppText variant="caption">{formatDateTime(agreementAcceptedAt)} · helmets, 80 km/h limit, traffic laws</AppText>
          </View>
        </View>

        <View className="mt-4 w-full rounded-lg border border-line bg-surface-card p-4">
          <View className="flex-row justify-between py-1">
            <AppText variant="bodySm" tone="secondary">
              Pickup
            </AppText>
            <AppText variant="bodySm" weight="semibold">
              {draft.pickupAt ? formatDateTime(draft.pickupAt) : '—'}
            </AppText>
          </View>
          <View className="flex-row justify-between py-1">
            <AppText variant="bodySm" tone="secondary">
              Return
            </AppText>
            <AppText variant="bodySm" weight="semibold">
              {draft.returnAt ? formatDateTime(draft.returnAt) : '—'}
            </AppText>
          </View>
          <View className="mt-1 flex-row justify-between border-t border-line pt-2">
            <AppText variant="bodySm" weight="bold">
              Total payable
            </AppText>
            <AppText variant="bodySm" weight="bold">
              {formatBDT(quote.totalPayable)}
            </AppText>
          </View>
          <AppText variant="caption" tone="success" className="mt-1">
            Includes a refundable deposit of {formatBDT(quote.deposit)}
          </AppText>
        </View>

        <AppText variant="caption" tone="muted" className="mt-4 text-center">
          Preview: the booking is saved on this phone only (see My bookings). Payment and owner
          confirmation come in a later update.
        </AppText>
      </View>

      <View className="pb-4">
        <PrimaryButton label="View booking" onPress={onViewBooking} />
        <Button variant="ghost" label="Back to home" onPress={onDone} className="mt-1" />
      </View>
    </SafeAreaView>
  );
}
