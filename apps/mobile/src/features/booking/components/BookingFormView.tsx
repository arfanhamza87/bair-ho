import {
  BOOKING_RULES,
  formatBDT,
  validateBooking,
  type BookingErrors,
  type RentalPeriod,
} from '@bairho/shared';
import { ArrowRight, CircleAlert, HardHat, MapPin, Truck } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, CustomInput, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import type { Bike, RentalSettings } from '@/types/bike';
import { cn } from '@/utils/cn';
import { addDays, isSameDay, minutesOfDay, startOfDay } from '@/utils/dates';

import type { BookingDraft } from '../BookingDraftProvider';
import { quoteForDraft } from '../quote';
import {
  BikeMiniCard,
  DateTimeField,
  FormSection,
  HelmetSizeRow,
  PERIOD_LABEL,
  PriceSummary,
} from './BookingParts';
import { DateTimeSheet } from './DateTimeSheet';

export interface BookingFormViewProps {
  bike: Bike;
  settings: RentalSettings;
  draft: BookingDraft;
  onChange: (patch: Partial<BookingDraft>) => void;
  /** Called only when the draft is valid. */
  onReview: () => void;
  onBack: () => void;
  /** Injectable clock for tests. */
  now?: () => Date;
}

const PERIODS: RentalPeriod[] = ['hour', 'day', 'month'];
const PERIOD_UNIT: Record<RentalPeriod, string> = { hour: 'hr', day: 'day', month: 'mo' };

export function BookingFormView({
  bike,
  settings,
  draft,
  onChange,
  onReview,
  onBack,
  now = () => new Date(),
}: BookingFormViewProps) {
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<'pickup' | 'return' | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const current = now();
  const errors: BookingErrors = showErrors ? validateBooking(draft, current) : {};
  const quote = quoteForDraft(draft, bike, settings);
  const earliestPickup = new Date(current.getTime() + BOOKING_RULES.minLeadMinutes * 60_000);

  function handleReview() {
    const found = validateBooking(draft, now());
    setShowErrors(true);
    if (Object.keys(found).length === 0) onReview();
  }

  const errorCount = Object.keys(errors).length;

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 + insets.bottom, paddingHorizontal: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Book this bike" subtitle="Step 1 of 2 · Details" showBack onBack={onBack} />
        <BikeMiniCard bike={bike} />

        {errorCount > 0 ? (
          <View accessibilityRole="alert" className="mt-5 flex-row items-center rounded-md border border-danger/50 bg-danger-soft p-3">
            <CircleAlert size={16} color={colors.danger.DEFAULT} />
            <AppText variant="bodySm" tone="danger" className="ml-2 flex-1">
              Please fix the {errorCount === 1 ? 'highlighted item' : `${errorCount} highlighted items`}.
            </AppText>
          </View>
        ) : null}

        <FormSection title="Rental duration" error={errors.period}>
          <View className="flex-row" style={{ gap: 8 }}>
            {PERIODS.map((period) => {
              const selected = draft.period === period;
              return (
                <Pressable
                  key={period}
                  onPress={() => onChange({ period })}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${PERIOD_LABEL[period]}, ${formatBDT(bike.pricing[period])} per ${period}`}
                  className={cn(
                    'flex-1 items-center rounded-md border px-2 py-3',
                    selected ? 'border-accent bg-accent-soft' : errors.period ? 'border-danger bg-surface-card' : 'border-line bg-surface-card',
                  )}>
                  <AppText variant="bodySm" weight="bold">
                    {PERIOD_LABEL[period]}
                  </AppText>
                  <AppText variant="caption" className="mt-0.5">
                    {formatBDT(bike.pricing[period])}/{PERIOD_UNIT[period]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </FormSection>

        <FormSection title="Pickup and return" error={errors.pickup ?? errors.return}>
          <View className="flex-row" style={{ gap: 10 }}>
            <DateTimeField label="Pickup" value={draft.pickupAt} error={Boolean(errors.pickup)} onPress={() => setSheet('pickup')} />
            <DateTimeField label="Return" value={draft.returnAt} error={Boolean(errors.return)} onPress={() => setSheet('return')} />
          </View>
        </FormSection>

        <FormSection title="Handover">
          <View className="flex-row" style={{ gap: 8 }}>
            <Pressable
              onPress={() => onChange({ delivery: false })}
              accessibilityRole="radio"
              accessibilityState={{ selected: !draft.delivery }}
              accessibilityLabel={`Pick up in ${bike.area.name}`}
              className={cn('flex-1 rounded-md border p-3', !draft.delivery ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card')}>
              <MapPin size={18} color={colors.accent.DEFAULT} />
              <AppText variant="bodySm" weight="bold" className="mt-2">
                Pick up
              </AppText>
              <AppText variant="caption">{bike.area.name} · Free</AppText>
            </Pressable>
            <Pressable
              onPress={() => onChange({ delivery: true })}
              disabled={!bike.doorstepDelivery}
              accessibilityRole="radio"
              accessibilityState={{ selected: draft.delivery, disabled: !bike.doorstepDelivery }}
              accessibilityLabel={bike.doorstepDelivery ? `Doorstep delivery, ${formatBDT(settings.deliveryFee)}` : 'Doorstep delivery not available for this bike'}
              className={cn(
                'flex-1 rounded-md border p-3',
                draft.delivery ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
                !bike.doorstepDelivery && 'opacity-40',
              )}>
              <Truck size={18} color={colors.accent.DEFAULT} />
              <AppText variant="bodySm" weight="bold" className="mt-2">
                Doorstep delivery
              </AppText>
              <AppText variant="caption">
                {bike.doorstepDelivery ? `By BairHo staff · ${formatBDT(settings.deliveryFee)}` : 'Not available'}
              </AppText>
            </Pressable>
          </View>
          {draft.delivery ? (
            <CustomInput
              className="mt-4"
              label="Delivery address"
              placeholder="House, road, area"
              value={draft.deliveryAddress}
              onChangeText={(text) => onChange({ deliveryAddress: text })}
              error={errors.address}
              multiline
              maxLength={200}
            />
          ) : null}
        </FormSection>

        <FormSection title="Helmets" error={errors.helmets}>
          <View className="rounded-lg border border-line bg-surface-card px-3 py-2">
            <View className="flex-row items-center pb-1">
              <HardHat size={16} color={colors.success.DEFAULT} />
              <AppText variant="caption" tone="success" className="ml-2 flex-1">
                2 helmets are required on every ride (rider + passenger), supplied by BairHo.
              </AppText>
            </View>
            <HelmetSizeRow
              label="Rider"
              value={draft.riderHelmetSize}
              onChange={(size) => onChange({ riderHelmetSize: size })}
              error={Boolean(errors.helmets) && !draft.riderHelmetSize}
            />
            <HelmetSizeRow
              label="Passenger"
              value={draft.passengerHelmetSize}
              onChange={(size) => onChange({ passengerHelmetSize: size })}
              error={Boolean(errors.helmets) && !draft.passengerHelmetSize}
            />
          </View>
        </FormSection>

        <FormSection title="Price">
          {quote && draft.period ? (
            <PriceSummary quote={quote} bike={bike} period={draft.period} settings={settings} />
          ) : (
            <View className="rounded-lg border border-dashed border-line-strong p-4">
              <AppText variant="bodySm" tone="secondary">
                Choose a rental duration, pickup and return to see your total.
              </AppText>
            </View>
          )}
        </FormSection>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <View className="mr-4">
          <AppText variant="caption">Total payable</AppText>
          <AppText variant="price">{quote ? formatBDT(quote.totalPayable) : '—'}</AppText>
        </View>
        <PrimaryButton label="Review booking" rightIcon={ArrowRight} onPress={handleReview} className="flex-1" />
      </View>

      {sheet === 'pickup' ? (
        <DateTimeSheet
          title="Pickup date and time"
          initial={draft.pickupAt}
          minDate={earliestPickup}
          maxDate={addDays(current, BOOKING_RULES.maxAdvanceDays)}
          isSlotDisabled={(day, minutes) =>
            isSameDay(day, earliestPickup) && minutes < minutesOfDay(earliestPickup)
          }
          onApply={(value) => {
            // Keep the return valid-looking: clear it if it is no longer after pickup.
            const keepReturn = draft.returnAt && draft.returnAt.getTime() > value.getTime();
            onChange({ pickupAt: value, ...(keepReturn ? {} : { returnAt: null }) });
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
      {sheet === 'return' ? (
        <DateTimeSheet
          title="Return date and time"
          initial={draft.returnAt}
          minDate={draft.pickupAt ?? earliestPickup}
          maxDate={addDays(startOfDay(draft.pickupAt ?? current), BOOKING_RULES.maxMonths * BOOKING_RULES.monthDays)}
          rangeStart={draft.pickupAt}
          isSlotDisabled={(day, minutes) =>
            draft.pickupAt ? isSameDay(day, draft.pickupAt) && minutes <= minutesOfDay(draft.pickupAt) : false
          }
          onApply={(value) => {
            onChange({ returnAt: value });
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </View>
  );
}
