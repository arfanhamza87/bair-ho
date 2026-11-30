import { formatBDT, ownerEarning, parseWholeNumber, validatePricing } from '@bairho/shared';
import { CalendarDays, Eye, PauseCircle, PencilLine, Tag, Truck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, CustomInput, FilterChip, MenuGroup, MenuRow, PrimaryButton, Screen, StatusBadge, SwitchRow } from '@/components/ui';
import { CONDITION_LABEL, FEATURE_OPTIONS, WEEKDAY_LABELS } from '@/features/listing/content';
import type { BikeCondition, BikePricing } from '@/types/bike';

import type { BikeEdits, GarageBike, OwnerRequest } from '../model';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import { BIKE_BADGE, BikeThumb, rangeText, REQUEST_BADGE } from './GarageParts';

// ---------------------------------------------------------------------------
// Bike overview
// ---------------------------------------------------------------------------

export interface ManageBikeViewProps {
  bike: GarageBike;
  /** Accepted / active bookings for this bike, soonest first. */
  upcoming: readonly { request: OwnerRequest; status: 'accepted' | 'active' }[];
  onViewListing: () => void;
  onEdit: () => void;
  onPricing: () => void;
  onAvailability: () => void;
  onTogglePause: (paused: boolean) => void;
  onOpenRequest: (id: string) => void;
}

export function ManageBikeView({ bike, upcoming, onViewListing, onEdit, onPricing, onAvailability, onTogglePause, onOpenRequest }: ManageBikeViewProps) {
  const badge = BIKE_BADGE[bike.status];
  return (
    <Screen>
      <CustomHeader title={bike.title} subtitle={bike.areaLabel} showBack />
      <View className="flex-row items-center rounded-lg border border-line bg-surface-card p-3">
        <BikeThumb uri={bike.imageUrl} size={96} />
        <View className="ml-3 flex-1">
          <StatusBadge status={badge.status} label={badge.label} />
          <AppText variant="bodySm" weight="semibold" className="mt-2">
            {formatBDT(bike.pricing.hour)}/hr · {formatBDT(bike.pricing.day)}/day
          </AppText>
          <AppText variant="caption">{formatBDT(bike.pricing.month)}/month</AppText>
        </View>
      </View>

      <MenuGroup title="Listing" className="mt-6">
        <MenuRow icon={Eye} label="View listing" description="As renters see it" onPress={onViewListing} />
        <MenuRow icon={PencilLine} label="Edit listing" description="Description, condition, features, delivery" onPress={onEdit} />
        <MenuRow icon={Tag} label="Update pricing" description="Hourly, daily and monthly" onPress={onPricing} />
        <MenuRow icon={CalendarDays} label="Manage availability" description="Rental days and blocked dates" onPress={onAvailability} />
      </MenuGroup>

      <MenuGroup className="mt-4">
        <SwitchRow
          icon={PauseCircle}
          label="Accept new requests"
          description={bike.status === 'paused' ? 'Paused: hidden from search, existing bookings stay' : 'Live: renters can find and request it'}
          value={bike.status !== 'paused'}
          onValueChange={(on) => onTogglePause(!on)}
        />
      </MenuGroup>

      <AppText variant="cardTitle" className="mt-7">
        Upcoming bookings
      </AppText>
      {upcoming.length === 0 ? (
        <AppText variant="bodySm" tone="secondary" className="mt-2">
          No accepted bookings for this bike.
        </AppText>
      ) : (
        <MenuGroup className="mt-3">
          {upcoming.map(({ request, status }) => (
            <MenuRow
              key={request.id}
              icon={CalendarDays}
              label={request.renterName}
              description={rangeText(request.pickupAt, request.returnAt)}
              trailing={<StatusBadge status={REQUEST_BADGE[status].status} label={REQUEST_BADGE[status].label} />}
              onPress={() => onOpenRequest(request.id)}
            />
          ))}
        </MenuGroup>
      )}
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------

const UNIT = { hour: 'Hourly price', day: 'Daily price', month: 'Monthly price' } as const;

export function PricingEditView({ bike, commissionRate, onSave }: { bike: GarageBike; commissionRate: number; onSave: (pricing: BikePricing) => void }) {
  const [text, setText] = useState({ hour: String(bike.pricing.hour), day: String(bike.pricing.day), month: String(bike.pricing.month) });
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validatePricing(text) : {};

  function save() {
    setSubmitted(true);
    if (Object.keys(validatePricing(text)).length > 0) return;
    onSave({ hour: parseWholeNumber(text.hour)!, day: parseWholeNumber(text.day)!, month: parseWholeNumber(text.month)! });
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <CustomHeader title="Update pricing" subtitle={bike.title} showBack />
      <View style={{ gap: 16 }}>
        {(['hour', 'day', 'month'] as const).map((unit) => {
          const value = parseWholeNumber(text[unit]);
          return (
            <CustomInput
              key={unit}
              label={UNIT[unit]}
              prefix="৳"
              value={text[unit]}
              onChangeText={(next) => setText((current) => ({ ...current, [unit]: next }))}
              error={errors[unit]}
              keyboardType="number-pad"
              maxLength={7}
              hint={value ? `You earn ${formatBDT(ownerEarning(value, commissionRate))} per ${unit}` : undefined}
            />
          );
        })}
      </View>
      <AppText variant="caption" tone="muted" className="mt-4">
        New prices apply to new requests only. Accepted bookings keep their price.
      </AppText>
      <View className="mt-auto pt-8">
        <PrimaryButton label="Save prices" onPress={save} />
      </View>
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Edit listing
// ---------------------------------------------------------------------------

export function ListingEditView({ bike, onSave }: { bike: GarageBike; onSave: (edits: BikeEdits) => void }) {
  const [description, setDescription] = useState(bike.description);
  const [condition, setCondition] = useState<BikeCondition>(bike.condition);
  const [features, setFeatures] = useState<string[]>(bike.features);
  const [doorstepDelivery, setDoorstepDelivery] = useState(bike.doorstepDelivery);
  const [error, setError] = useState<string | null>(null);
  const options = [...new Set([...FEATURE_OPTIONS, ...bike.features])];

  function save() {
    if (description.trim().length < 20) {
      setError('Write at least 20 characters');
      return;
    }
    onSave({ description: description.trim(), condition, features, doorstepDelivery });
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <CustomHeader title="Edit listing" subtitle={bike.title} showBack />
      <CustomInput
        label="Description"
        value={description}
        onChangeText={(next) => {
          setDescription(next);
          setError(null);
        }}
        error={error}
        multiline
        textAlignVertical="top"
        inputClassName="min-h-28"
        maxLength={600}
      />
      <AppText variant="bodySm" weight="semibold" tone="secondary" className="mb-2 mt-5">
        Condition
      </AppText>
      <View className="flex-row flex-wrap" style={{ gap: 8 }}>
        {(['excellent', 'good', 'fair'] as const).map((item) => (
          <FilterChip key={item} label={CONDITION_LABEL[item]} selected={condition === item} onPress={() => setCondition(item)} />
        ))}
      </View>
      <AppText variant="bodySm" weight="semibold" tone="secondary" className="mb-2 mt-5">
        Features
      </AppText>
      <View className="flex-row flex-wrap" style={{ gap: 8 }}>
        {options.map((item) => (
          <FilterChip
            key={item}
            label={item}
            selected={features.includes(item)}
            onPress={() => setFeatures((current) => (current.includes(item) ? current.filter((f) => f !== item) : [...current, item]))}
          />
        ))}
      </View>
      <MenuGroup className="mt-5">
        <SwitchRow icon={Truck} label="Allow doorstep delivery" value={doorstepDelivery} onValueChange={setDoorstepDelivery} />
      </MenuGroup>
      <AppText variant="caption" tone="muted" className="mt-4">
        Changing photos, model or papers needs a new review by BairHo, so it isn&apos;t possible here yet.
      </AppText>
      <View className="mt-auto pt-8">
        <PrimaryButton label="Save changes" onPress={save} />
      </View>
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

export function AvailabilityView({
  bike,
  booked,
  now,
  onChange,
}: {
  bike: GarageBike;
  booked: Set<string>;
  now: Date;
  onChange: (edits: Pick<BikeEdits, 'blockedDates' | 'availableDays'>) => void;
}) {
  const toggleDay = (day: number) => {
    const days = bike.availableDays.includes(day) ? bike.availableDays.filter((item) => item !== day) : [...bike.availableDays, day].sort();
    if (days.length > 0) onChange({ availableDays: days });
  };
  return (
    <Screen>
      <CustomHeader title="Availability" subtitle={bike.title} showBack />
      <AppText variant="bodySm" weight="semibold" tone="secondary" className="mb-2">
        Rental days every week
      </AppText>
      <View className="flex-row flex-wrap" style={{ gap: 8 }}>
        {WEEKDAY_LABELS.map((label, day) => (
          <FilterChip key={label} label={label} selected={bike.availableDays.includes(day)} onPress={() => toggleDay(day)} />
        ))}
      </View>

      <AppText variant="bodySm" weight="semibold" tone="secondary" className="mb-2 mt-6">
        Tap a day to block or unblock it
      </AppText>
      <View className="rounded-lg border border-line bg-surface-card p-3">
        <AvailabilityCalendar
          now={now}
          booked={booked}
          blocked={bike.blockedDates}
          availableDays={bike.availableDays}
          onToggle={(key) =>
            onChange({
              blockedDates: bike.blockedDates.includes(key) ? bike.blockedDates.filter((item) => item !== key) : [...bike.blockedDates, key].sort(),
            })
          }
        />
      </View>
      <AppText variant="caption" tone="muted" className="mt-3">
        Booked days can&apos;t be blocked. Changes save straight away (on this phone).
      </AppText>
    </Screen>
  );
}
