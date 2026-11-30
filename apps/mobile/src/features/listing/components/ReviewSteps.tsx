import {
  BIKE_PHOTO_SLOTS,
  formatBDT,
  ownerEarning,
  PAPER_SLOTS,
  parseWholeNumber,
  type ListingDraft,
  type ListingErrors,
  type ListingStep,
} from '@bairho/shared';
import { Image } from 'expo-image';
import { CircleCheck, CircleDashed, ShieldCheck } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText, Button, Checkbox } from '@/components/ui';
import { colors } from '@/theme';
import type { BikeCategory, BikeModel, ServiceArea } from '@/types/bike';
import { formatLongDate } from '@/utils/dates';

import { CONDITION_LABEL, engineCcOf, listingTitle, PAPER_LABEL, WEEKDAY_LABELS } from '../content';
import { FieldError } from './FormParts';

function Section({ title, step, onEdit, children }: { title: string; step: ListingStep; onEdit?: (step: ListingStep) => void; children: ReactNode }) {
  return (
    <View className="rounded-lg border border-line bg-surface-card p-4">
      <View className="flex-row items-center justify-between">
        <AppText variant="cardTitle">{title}</AppText>
        {onEdit ? <Button variant="ghost" size="sm" label="Edit" accessibilityLabel={`Edit ${title.toLowerCase()}`} onPress={() => onEdit(step)} /> : null}
      </View>
      <View className="mt-1">{children}</View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-row justify-between py-1.5">
      <AppText variant="bodySm" tone="secondary">
        {label}
      </AppText>
      <AppText variant="bodySm" weight="semibold" className="ml-4 flex-1 text-right">
        {value}
      </AppText>
    </View>
  );
}

function daysText(days: number[]): string {
  if (days.length === 7) return 'Every day';
  return days.map((day) => WEEKDAY_LABELS[day]).join(', ') || '—';
}

export interface ListingSummaryProps {
  draft: ListingDraft;
  categories: readonly BikeCategory[];
  models: readonly BikeModel[];
  areas: readonly ServiceArea[];
  commissionRate: number;
  /** Shows an Edit button per section. */
  onEdit?: (step: ListingStep) => void;
}

/** Everything in a listing, grouped by form step. Used by Review and My listings. */
export function ListingSummary({ draft, categories, models, areas, commissionRate, onEdit }: ListingSummaryProps) {
  const category = categories.find((item) => item.id === draft.categoryId);
  const area = areas.find((item) => item.id === draft.areaId);
  const cc = engineCcOf(draft, models);
  const photos = [...BIKE_PHOTO_SLOTS.map((slot) => draft.photos[slot]), ...draft.extraPhotos].filter(
    (uri): uri is string => Boolean(uri),
  );
  const papers = PAPER_SLOTS.filter((slot) => draft.papers[slot]);

  return (
    <View style={{ gap: 12 }}>
      <Section title="Bike" step="model" onEdit={onEdit}>
        <Row label="Model" value={listingTitle(draft, models)} />
        <Row label="Category" value={category?.label ?? '—'} />
        <Row label="Engine" value={cc ? `${cc}cc` : '—'} />
      </Section>

      <Section title="Specifications" step="specs" onEdit={onEdit}>
        <Row label="Year" value={draft.year || '—'} />
        <Row label="Transmission" value={draft.transmission === 'manual' ? 'Manual' : 'Automatic'} />
        <Row label="Odometer" value={draft.odometerKm ? `${Number(draft.odometerKm).toLocaleString('en-US')} km` : '—'} />
        <Row label="Condition" value={draft.condition ? CONDITION_LABEL[draft.condition] : '—'} />
        {draft.colour.trim() ? <Row label="Colour" value={draft.colour.trim()} /> : null}
        {draft.features.length ? <Row label="Features" value={draft.features.join(', ')} /> : null}
        {draft.description.trim() ? (
          <AppText variant="bodySm" tone="secondary" className="mt-2">
            {draft.description.trim()}
          </AppText>
        ) : null}
      </Section>

      <Section title="Photos" step="photos" onEdit={onEdit}>
        <AppText variant="caption" className="mb-2">
          {photos.length} photo{photos.length === 1 ? '' : 's'}
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {photos.map((uri) => (
            <View key={uri} className="h-16 w-20 overflow-hidden rounded-md border border-line">
              <Image source={{ uri }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
            </View>
          ))}
        </ScrollView>
      </Section>

      <Section title="Registration" step="registration" onEdit={onEdit}>
        <Row label="Number" value={draft.registrationNumber.trim() || '—'} />
        {papers.map((slot) => (
          <Row key={slot} label={PAPER_LABEL[slot].replace(' (optional)', '')} value="Added" />
        ))}
      </Section>

      <Section title="Pickup location" step="location" onEdit={onEdit}>
        <Row label="Area" value={area ? `${area.name}, ${area.city}` : '—'} />
        <Row label="Address" value={draft.address.trim() || '—'} />
        {draft.landmark.trim() ? <Row label="Landmark" value={draft.landmark.trim()} /> : null}
        <Row label="Doorstep delivery" value={draft.doorstepDelivery ? 'Allowed' : 'Pickup only'} />
      </Section>

      <Section title="Pricing" step="pricing" onEdit={onEdit}>
        {(['hour', 'day', 'month'] as const).map((unit) => {
          const price = parseWholeNumber(draft.pricing[unit]);
          return (
            <Row
              key={unit}
              label={`Per ${unit}`}
              value={price ? `${formatBDT(price)} (you earn ${formatBDT(ownerEarning(price, commissionRate))})` : '—'}
            />
          );
        })}
      </Section>

      <Section title="Availability" step="availability" onEdit={onEdit}>
        <Row label="Days" value={daysText(draft.availableDays)} />
        <Row label="From" value={draft.availableFrom ? formatLongDate(new Date(draft.availableFrom)) : '—'} />
      </Section>
    </View>
  );
}

function CheckItem({ done, title, detail, onPress, actionLabel }: { done: boolean; title: string; detail: string; onPress?: () => void; actionLabel?: string }) {
  const Icon = done ? CircleCheck : CircleDashed;
  return (
    <View accessible={!onPress} accessibilityLabel={`${title}: ${done ? 'done' : 'not done'}`} className="flex-row items-start py-2.5">
      <Icon size={20} color={done ? colors.success.DEFAULT : colors.warning.DEFAULT} />
      <View className="ml-3 flex-1">
        <AppText variant="bodySm" weight="semibold">
          {title}
        </AppText>
        <AppText variant="caption" className="mt-0.5">
          {detail}
        </AppText>
      </View>
      {onPress && actionLabel ? (
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={actionLabel} hitSlop={8}>
          <AppText variant="bodySm" weight="semibold" tone="accent">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface SubmitStepProps {
  draft: ListingDraft;
  errors: ListingErrors;
  onChange: (patch: Partial<ListingDraft>) => void;
  /** Identity verification submitted (pending) or verified. */
  identitySubmitted: boolean;
  identityLabel: string;
  onOpenVerification: () => void;
  /** Steps 1–8 all complete. */
  detailsComplete: boolean;
}

export function SubmitStep({ draft, errors, onChange, identitySubmitted, identityLabel, onOpenVerification, detailsComplete }: SubmitStepProps) {
  return (
    <View>
      <View className="rounded-lg border border-line bg-surface-card px-4 py-2">
        <CheckItem done={detailsComplete} title="Listing details" detail="Bike, photos, location, prices and availability" />
        <View className="border-t border-line" />
        <CheckItem done={detailsComplete} title="Registration papers" detail="Registration certificate and tax token photos" />
        <View className="border-t border-line" />
        <CheckItem
          done={identitySubmitted}
          title="Your identity verification"
          detail={identitySubmitted ? identityLabel : 'NID, driving licence and selfie are required for owners'}
          onPress={identitySubmitted ? undefined : onOpenVerification}
          actionLabel={identitySubmitted ? undefined : 'Verify now'}
        />
      </View>
      <FieldError message={errors.identity} />

      <View className="mt-5">
        <Checkbox
          checked={draft.declarationAccepted}
          onChange={(declarationAccepted) => onChange({ declarationAccepted })}
          label="I own this motorcycle or am authorised to rent it out. Its papers are valid and it is safe to ride."
          error={errors.declarationAccepted}
        />
      </View>

      <View className="mt-5 flex-row items-start rounded-lg border border-info/40 bg-info-soft p-3">
        <ShieldCheck size={18} color={colors.info.DEFAULT} />
        <AppText variant="caption" className="ml-3 flex-1">
          BairHo reviews your listing and papers, and staff may inspect the bike before it goes live. Preview: nothing is
          sent yet and there is no real review.
        </AppText>
      </View>
    </View>
  );
}
