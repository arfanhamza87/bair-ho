import type { Quote } from '@bairho/shared';
import { ArrowRight, CalendarCheck, Clock, HardHat, MapPin, Pencil, ShieldCheck, Truck, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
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
  /** e.g. "Full Face Pro (M), Open Face City (L)" */
  helmetDescription: string;
  onEdit: () => void;
  /** Go on to the safety agreement. */
  onContinue: () => void;
  /** Shown when the rider is not verified yet (does not block in this preview). */
  onVerify?: () => void;
}

/** Step 2: review everything before confirming. */
export function BookingReviewView({
  bike,
  settings,
  draft,
  quote,
  helmetDescription,
  onEdit,
  onContinue,
  onVerify,
}: BookingReviewViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 170 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Review booking" subtitle="Check everything before the safety agreement" showBack onBack={onEdit} />
        <BikeMiniCard bike={bike} />

        {onVerify ? (
          <Pressable
            onPress={onVerify}
            accessibilityRole="button"
            accessibilityLabel="Verify your NID and driving licence before pickup"
            className="mt-4 flex-row items-center rounded-lg border border-warning/40 bg-warning-soft p-3">
            <ShieldCheck size={18} color={colors.warning.DEFAULT} />
            <View className="ml-3 flex-1">
              <AppText variant="bodySm" weight="bold" tone="warning">
                Verify your identity before pickup
              </AppText>
              <AppText variant="caption">BairHo staff check your NID and licence at handover.</AppText>
            </View>
            <AppText variant="bodySm" weight="semibold" tone="accent">
              Verify
            </AppText>
          </Pressable>
        ) : null}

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
            value={helmetDescription}
          />
        </View>

        <View className="mt-5">
          <PriceSummary
            quote={quote}
            bike={bike}
            period={draft.period}
            settings={settings}
            helmetDescription={helmetDescription}
          />
        </View>

        <AppText variant="caption" tone="muted" className="mt-4">
          Preview: the next step confirms the booking with a reference number, but nothing is saved,
          no payment is taken and the owner is not notified yet.
        </AppText>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <PrimaryButton label="Continue to safety agreement" rightIcon={ArrowRight} onPress={onContinue} />
        <Button variant="ghost" label="Edit booking" leftIcon={Pencil} onPress={onEdit} className="mt-1" />
      </View>
    </View>
  );
}
