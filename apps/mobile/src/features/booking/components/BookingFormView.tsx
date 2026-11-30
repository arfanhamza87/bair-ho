import {
  BOOKING_RULES,
  formatBDT,
  REQUIRED_HELMETS,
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
import { dailyTotal, describeSelections, totalQuantity } from '@/features/helmets/selection';
import type { Helmet } from '@/types/helmet';

import { quoteForDraft, validateDraft } from '../quote';
import {
  BikeMiniCard,
  DateTimeField,
  FormSection,
  PERIOD_LABEL,
  PriceSummary,
} from './BookingParts';
import { DateTimeSheet } from './DateTimeSheet';

export interface BookingFormViewProps {
  bike: Bike;
  settings: RentalSettings;
  /** Helmet stock, for names and prices of the chosen helmets. */
  helmets: readonly Helmet[];
  draft: BookingDraft;
  onChange: (patch: Partial<BookingDraft>) => void;
  /** Called only when the draft is valid. */
  onReview: () => void;
  onChooseHelmets: () => void;
  onBack: () => void;
  /** Injectable clock for tests. */
  now?: () => Date;
}

const PERIODS: RentalPeriod[] = ['hour', 'day', 'month'];
const PERIOD_UNIT: Record<RentalPeriod, string> = { hour: 'hr', day: 'day', month: 'mo' };

export function BookingFormView({
  bike,
  settings,
  helmets,
  draft,
  onChange,
  onReview,
  onChooseHelmets,
  onBack,
  now = () => new Date(),
}: BookingFormViewProps) {
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<'pickup' | 'return' | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const current = now();
  const errors: BookingErrors = showErrors ? validateDraft(draft, current) : {};
  const quote = quoteForDraft(draft, bike, settings, helmets);
  const helmetCount = totalQuantity(draft.helmets);
  const helmetDescription = describeSelections(draft.helmets, helmets);
  const earliestPickup = new Date(current.getTime() + BOOKING_RULES.minLeadMinutes * 60_000);

  function handleReview() {
    const found = validateDraft(draft, now());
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
        <CustomHeader title="Book this bike" subtitle="Choose dates, handover and helmets" showBack onBack={onBack} />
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
          <Pressable
            onPress={onChooseHelmets}
            accessibilityRole="button"
            accessibilityLabel={
              helmetCount === REQUIRED_HELMETS
                ? `Helmets: ${helmetDescription}. Change`
                : `Choose helmets, ${helmetCount} of ${REQUIRED_HELMETS} chosen`
            }
            className={cn(
              'flex-row items-center rounded-lg border bg-surface-card p-3',
              errors.helmets ? 'border-danger' : helmetCount === REQUIRED_HELMETS ? 'border-accent' : 'border-line',
            )}>
            <View className="h-11 w-11 items-center justify-center rounded-full bg-success-soft">
              <HardHat size={20} color={colors.success.DEFAULT} />
            </View>
            <View className="ml-3 flex-1">
              <AppText variant="bodySm" weight="bold">
                {helmetCount === REQUIRED_HELMETS ? helmetDescription : `${helmetCount} of ${REQUIRED_HELMETS} helmets chosen`}
              </AppText>
              <AppText variant="caption" className="mt-0.5">
                {helmetCount === REQUIRED_HELMETS
                  ? `${formatBDT(dailyTotal(draft.helmets, helmets))}/day · rider + passenger`
                  : 'Required: one for the rider and one for the passenger'}
              </AppText>
            </View>
            <AppText variant="bodySm" weight="semibold" tone="accent">
              {helmetCount === REQUIRED_HELMETS ? 'Change' : 'Choose'}
            </AppText>
          </Pressable>
        </FormSection>

        <FormSection title="Price">
          {quote && draft.period ? (
            <PriceSummary
              quote={quote}
              bike={bike}
              period={draft.period}
              settings={settings}
              helmetDescription={helmetDescription}
            />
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
