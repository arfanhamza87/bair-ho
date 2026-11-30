import { BOOKING_RULES, formatBDT, LISTING_RULES, ownerEarning, parseWholeNumber } from '@bairho/shared';
import { Lightbulb, MapPin, Truck } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, CalendarPicker, CustomInput, FilterChip, MenuGroup, SwitchRow } from '@/components/ui';
import { colors } from '@/theme';
import type { ServiceArea } from '@/types/bike';
import { addDays, formatLongDate, formatTime, startOfDay } from '@/utils/dates';

import { WEEKDAY_LABELS, type PriceHint } from '../content';
import type { StepProps } from './BasicsSteps';
import { ChipWrap, FieldError, FieldLabel } from './FormParts';

export function LocationStep({ draft, errors, onChange, areas }: StepProps & { areas: readonly ServiceArea[] }) {
  return (
    <View style={{ gap: 18 }}>
      <View>
        <FieldLabel>Area</FieldLabel>
        <ChipWrap>
          {areas.map((area) => (
            <FilterChip
              key={area.id}
              label={`${area.name}, ${area.city}`}
              icon={MapPin}
              selected={draft.areaId === area.id}
              onPress={() => onChange({ areaId: area.id })}
            />
          ))}
        </ChipWrap>
        <FieldError message={errors.areaId} />
      </View>

      <CustomInput
        label="Pickup address"
        placeholder="House, road, block"
        value={draft.address}
        onChangeText={(address) => onChange({ address })}
        error={errors.address}
        maxLength={200}
        hint="Only shared with confirmed renters and BairHo staff."
      />
      <CustomInput
        label="Landmark (optional)"
        placeholder="e.g. Opposite the mosque gate"
        value={draft.landmark}
        onChangeText={(landmark) => onChange({ landmark })}
        maxLength={100}
      />

      <MenuGroup>
        <SwitchRow
          icon={Truck}
          label="Allow doorstep delivery"
          description="BairHo staff collect the bike here and deliver it to the renter"
          value={draft.doorstepDelivery}
          onValueChange={(doorstepDelivery) => onChange({ doorstepDelivery })}
        />
      </MenuGroup>
      <AppText variant="caption" tone="muted">
        A map pin comes in a later update.
      </AppText>
    </View>
  );
}

const UNIT_LABEL = { hour: 'Hourly price', day: 'Daily price', month: 'Monthly price' } as const;
const UNIT_SHORT = { hour: 'hour', day: 'day', month: 'month' } as const;

export function PricingStep({
  draft,
  errors,
  onChange,
  hint,
  commissionRate,
}: StepProps & { hint: PriceHint | null; commissionRate: number }) {
  const keepPercent = Math.round((1 - commissionRate) * 100);
  return (
    <View>
      {hint ? (
        <View className="mb-5 flex-row items-start rounded-lg border border-line bg-surface-card p-4">
          <Lightbulb size={18} color={colors.warning.DEFAULT} />
          <View className="ml-3 flex-1">
            <AppText variant="bodySm" weight="bold">
              Similar bikes on BairHo
            </AppText>
            <AppText variant="caption" className="mt-1">
              {hint.basis === 'model' ? 'Same model' : 'Same category'} ({hint.count} listed, sample data):{'\n'}
              {formatBDT(hint.hour[0])}–{formatBDT(hint.hour[1])}/hour · {formatBDT(hint.day[0])}–{formatBDT(hint.day[1])}/day ·{' '}
              {formatBDT(hint.month[0])}–{formatBDT(hint.month[1])}/month
            </AppText>
          </View>
        </View>
      ) : null}

      <View style={{ gap: 16 }}>
        {(['hour', 'day', 'month'] as const).map((unit) => {
          const value = parseWholeNumber(draft.pricing[unit]);
          return (
            <CustomInput
              key={unit}
              label={UNIT_LABEL[unit]}
              prefix="৳"
              placeholder="0"
              value={draft.pricing[unit]}
              onChangeText={(text) => onChange({ pricing: { ...draft.pricing, [unit]: text } })}
              error={errors[unit]}
              keyboardType="number-pad"
              maxLength={7}
              hint={value ? `You earn ${formatBDT(ownerEarning(value, commissionRate))} per ${UNIT_SHORT[unit]}` : undefined}
            />
          );
        })}
      </View>

      <AppText variant="caption" tone="muted" className="mt-4">
        You keep {keepPercent}% of the rental price. BairHo&apos;s {100 - keepPercent}% covers delivery staff, paper checks,
        helmets and support. Renters also pay a refundable deposit, which goes back to them.
      </AppText>
    </View>
  );
}

export function AvailabilityStep({ draft, errors, onChange, now }: StepProps & { now: Date }) {
  const toggleDay = (day: number) =>
    onChange({
      availableDays: draft.availableDays.includes(day)
        ? draft.availableDays.filter((item) => item !== day)
        : [...draft.availableDays, day].sort(),
    });
  const today = startOfDay(now);
  const from = draft.availableFrom ? new Date(draft.availableFrom) : null;

  return (
    <View>
      <FieldLabel>Days the bike can be rented</FieldLabel>
      <ChipWrap>
        {WEEKDAY_LABELS.map((label, day) => (
          <FilterChip key={label} label={label} selected={draft.availableDays.includes(day)} onPress={() => toggleDay(day)} />
        ))}
      </ChipWrap>
      <FieldError message={errors.availableDays} />
      <AppText variant="caption" tone="muted" className="mt-2">
        Handover times are {formatTime(BOOKING_RULES.openHour * 60)} to {formatTime(BOOKING_RULES.closeHour * 60)}.
      </AppText>

      <FieldLabel className="mt-6">Available from</FieldLabel>
      <View className="rounded-lg border border-line bg-surface-card p-3">
        <CalendarPicker
          value={from}
          onChange={(day) => onChange({ availableFrom: startOfDay(day).toISOString() })}
          minDate={today}
          maxDate={addDays(today, LISTING_RULES.maxStartDays)}
        />
      </View>
      {from ? (
        <AppText variant="bodySm" weight="semibold" className="mt-2">
          From {formatLongDate(from)}
        </AppText>
      ) : null}
      <FieldError message={errors.availableFrom} />
    </View>
  );
}
