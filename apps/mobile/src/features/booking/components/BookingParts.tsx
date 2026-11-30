import { formatBDT, type Quote, type RentalPeriod } from '@bairho/shared';
import { CalendarDays, ShieldCheck } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { BikeImage } from '@/components/bike/BikeImage';
import { AppText } from '@/components/ui';
import { colors } from '@/theme';
import { areaLabel, bikeName, type Bike, type RentalSettings } from '@/types/bike';
import { cn } from '@/utils/cn';
import { formatDateTime, formatDuration } from '@/utils/dates';

import { HELMET_SIZES, type HelmetSize } from '../BookingDraftProvider';

export const PERIOD_LABEL: Record<RentalPeriod, string> = { hour: 'Hourly', day: 'Daily', month: 'Monthly' };
const PERIOD_UNIT: Record<RentalPeriod, string> = { hour: 'hour', day: 'day', month: 'month' };

export function FormSection({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return (
    <View className="mt-7">
      <AppText variant="cardTitle">{title}</AppText>
      <View className="mt-3">{children}</View>
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" className="mt-2">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export function BikeMiniCard({ bike }: { bike: Bike }) {
  return (
    <View className="flex-row items-center rounded-lg border border-line bg-surface-card p-3">
      <BikeImage uri={bike.imageUrl} label={bikeName(bike)} aspectRatio={1.3} compact className="w-20 rounded-md" />
      <View className="ml-3 flex-1">
        <AppText variant="cardTitle" numberOfLines={1}>
          {bikeName(bike)}
        </AppText>
        <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
          {bike.model.engineCc}cc · {areaLabel(bike.area)}
        </AppText>
      </View>
    </View>
  );
}

/** Tappable field that shows a chosen date & time (opens the picker sheet). */
export function DateTimeField({
  label,
  value,
  error,
  onPress,
}: {
  label: string;
  value: Date | null;
  error?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value ? formatDateTime(value) : 'not set'}. Change`}
      className={cn(
        'min-h-14 flex-1 justify-center rounded-md border bg-surface-card px-3 py-2',
        error ? 'border-danger' : 'border-line-strong',
      )}>
      <AppText variant="overline" tone="muted">
        {label}
      </AppText>
      <View className="mt-1 flex-row items-center">
        <CalendarDays size={14} color={value ? colors.accent.DEFAULT : colors.content.muted} />
        <AppText variant="bodySm" weight="semibold" tone={value ? 'primary' : 'muted'} className="ml-1.5 flex-1" numberOfLines={1}>
          {value ? formatDateTime(value) : 'Choose'}
        </AppText>
      </View>
    </Pressable>
  );
}

export function HelmetSizeRow({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: HelmetSize | null;
  onChange: (size: HelmetSize) => void;
  error?: boolean;
}) {
  return (
    <View className="flex-row items-center py-2">
      <AppText variant="bodySm" weight="semibold" className="w-24">
        {label}
      </AppText>
      <View className="flex-1 flex-row" style={{ gap: 8 }}>
        {HELMET_SIZES.map((size) => {
          const selected = value === size;
          return (
            <Pressable
              key={size}
              onPress={() => onChange(size)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} helmet size ${size}`}
              className={cn(
                'h-10 flex-1 items-center justify-center rounded-md border',
                selected ? 'border-accent bg-accent-strong' : error ? 'border-danger bg-surface-card' : 'border-line bg-surface-card',
              )}>
              <AppText variant="bodySm" weight="bold">
                {size}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Line({ label, detail, value, tone }: { label: string; detail?: string; value: string; tone?: 'success' }) {
  return (
    <View accessible accessibilityLabel={`${label}${detail ? `, ${detail}` : ''}: ${value}`} className="flex-row items-start justify-between py-2">
      <View className="flex-1 pr-3">
        <AppText variant="bodySm">{label}</AppText>
        {detail ? <AppText variant="caption">{detail}</AppText> : null}
      </View>
      <AppText variant="bodySm" weight="semibold" tone={tone}>
        {value}
      </AppText>
    </View>
  );
}

/**
 * Full price breakdown. Non-refundable charges and the refundable deposit are
 * shown in separate blocks so renters can see what they get back.
 */
export function PriceSummary({
  quote,
  bike,
  period,
  settings,
}: {
  quote: Quote;
  bike: Bike;
  period: RentalPeriod;
  settings: RentalSettings;
}) {
  return (
    <View className="rounded-lg border border-line bg-surface-card p-4">
      <AppText variant="overline" tone="muted">
        Charges (non-refundable)
      </AppText>
      <Line
        label="Motorcycle rental"
        detail={`${formatDuration(period, quote.units)} × ${formatBDT(bike.pricing[period])}/${PERIOD_UNIT[period]}`}
        value={formatBDT(quote.rentalCharge)}
      />
      <Line
        label={`Helmets (${settings.helmetsPerBooking}: rider + passenger)`}
        detail={`${formatDuration('day', quote.days)} × ${formatBDT(settings.helmetFeePerDay)} each`}
        value={formatBDT(quote.helmetCharge)}
      />
      <Line
        label="Delivery"
        detail={quote.deliveryCharge > 0 ? 'Doorstep delivery by BairHo staff' : 'You pick up the bike'}
        value={quote.deliveryCharge > 0 ? formatBDT(quote.deliveryCharge) : 'Free'}
        tone={quote.deliveryCharge > 0 ? undefined : 'success'}
      />
      <Line
        label="Platform service fee"
        detail="BairHo booking fee, per booking"
        value={quote.serviceFee > 0 ? formatBDT(quote.serviceFee) : 'Free'}
        tone={quote.serviceFee > 0 ? undefined : 'success'}
      />
      <View className="mt-1 flex-row justify-between border-t border-line pt-3">
        <AppText variant="bodySm" weight="bold">
          Charges subtotal
        </AppText>
        <AppText variant="bodySm" weight="bold">
          {formatBDT(quote.nonRefundableTotal)}
        </AppText>
      </View>

      <View className="mt-4 rounded-md border border-success/40 bg-success-soft p-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <ShieldCheck size={16} color={colors.success.DEFAULT} />
            <AppText variant="bodySm" weight="bold" tone="success" className="ml-2">
              Security deposit (refundable)
            </AppText>
          </View>
          <AppText variant="bodySm" weight="bold" tone="success">
            {formatBDT(quote.deposit)}
          </AppText>
        </View>
        <AppText variant="caption" className="mt-1">
          {Math.round(settings.depositRate * 100)}% of the rental charge, returned after the bike passes the return check.
        </AppText>
      </View>

      <View
        accessible
        accessibilityLabel={`Total payable: ${formatBDT(quote.totalPayable)}`}
        className="mt-4 flex-row items-end justify-between border-t border-line pt-3">
        <View>
          <AppText variant="cardTitle">Total payable</AppText>
          <AppText variant="caption">Charges + refundable deposit</AppText>
        </View>
        <AppText variant="section" weight="extrabold">
          {formatBDT(quote.totalPayable)}
        </AppText>
      </View>
    </View>
  );
}
