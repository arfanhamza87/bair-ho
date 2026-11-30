import type { Quote } from '@bairho/shared';
import { CalendarCheck, Clock, HardHat, MapPin, Pencil, Truck, type LucideIcon } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, Button, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import type { Bike, RentalSettings } from '@/types/bike';
import { formatDateTime, formatDuration } from '@/utils/dates';

import type { BookingDraft } from '../BookingDraftProvider';
import { BikeMiniCard, PERIOD_LABEL, PriceSummary } from './BookingParts';

function SummaryRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-row items-start py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-elevated">
        <Icon size={17} color={colors.content.secondary} />
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="caption">{label}</AppText>
        <AppText variant="bodySm" weight="semibold" className="mt-0.5">
          {value}
        </AppText>
      </View>
    </View>
  );
}

export interface BookingReviewViewProps {
  bike: Bike;
  settings: RentalSettings;
  draft: BookingDraft & { period: NonNullable<BookingDraft['period']>; pickupAt: Date; returnAt: Date };
  quote: Quote;
  onEdit: () => void;
  onConfirm: () => void;
}

/** Step 2: review everything before confirming. */
export function BookingReviewView({ bike, settings, draft, quote, onEdit, onConfirm }: BookingReviewViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 170 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Review booking" subtitle="Step 2 of 2 · Check and confirm" showBack onBack={onEdit} />
        <BikeMiniCard bike={bike} />

        <View className="mt-5 rounded-lg border border-line bg-surface-card px-4">
          <SummaryRow
            icon={Clock}
            label="Duration"
            value={`${PERIOD_LABEL[draft.period]} · ${formatDuration(draft.period, quote.units)}`}
          />
          <View className="border-t border-line" />
          <SummaryRow icon={CalendarCheck} label="Pickup" value={formatDateTime(draft.pickupAt)} />
          <View className="border-t border-line" />
          <SummaryRow icon={CalendarCheck} label="Return" value={formatDateTime(draft.returnAt)} />
          <View className="border-t border-line" />
          <SummaryRow
            icon={draft.delivery ? Truck : MapPin}
            label="Handover"
            value={
              draft.delivery
                ? `Doorstep delivery by BairHo staff to ${draft.deliveryAddress.trim()}`
                : `Pick up in ${bike.area.name}, ${bike.area.city} (exact point shared after confirmation)`
            }
          />
          <View className="border-t border-line" />
          <SummaryRow
            icon={HardHat}
            label="Helmets"
            value={`Rider: ${draft.riderHelmetSize} · Passenger: ${draft.passengerHelmetSize}`}
          />
        </View>

        <View className="mt-5">
          <PriceSummary quote={quote} bike={bike} period={draft.period} settings={settings} />
        </View>

        <AppText variant="caption" tone="muted" className="mt-4">
          Preview: confirming shows a booking reference, but nothing is saved, no payment is taken
          and the owner is not notified yet.
        </AppText>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <PrimaryButton label="Confirm booking" leftIcon={CalendarCheck} onPress={onConfirm} />
        <Button variant="ghost" label="Edit booking" leftIcon={Pencil} onPress={onEdit} className="mt-1" />
      </View>
    </View>
  );
}
