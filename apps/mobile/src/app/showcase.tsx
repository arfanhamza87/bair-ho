/**
 * DEVELOPMENT-ONLY design system showcase. Only reachable in development builds
 * (see the root layout). Delete or keep out of production navigation.
 */
import { ArrowRight, Motorbike, Phone, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { BikeCard, BikeCardSkeleton, CategoryCard } from '@/components/bike';
import { CustomHeader } from '@/components/navigation';
import {
  AppText,
  BrandLogo,
  Button,
  ConfirmationModal,
  CustomInput,
  EmptyState,
  LoadingSkeleton,
  PrimaryButton,
  PriceTag,
  Rating,
  Screen,
  SearchBar,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
  type AppTextVariant,
  type BadgeStatus,
} from '@/components/ui';
import { CATEGORY_ICONS } from '@/constants/categories';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { colors, typography } from '@/theme';
import type { BikeCategoryId } from '@/types/bike';

const SWATCHES: { name: string; value: string }[] = [
  { name: 'Background', value: colors.surface.DEFAULT },
  { name: 'Secondary', value: colors.surface.secondary },
  { name: 'Card', value: colors.surface.card },
  { name: 'Accent', value: colors.accent.DEFAULT },
  { name: 'Light', value: colors.light },
  { name: 'Text 2', value: colors.content.secondary },
  { name: 'Success', value: colors.success.DEFAULT },
  { name: 'Warning', value: colors.warning.DEFAULT },
];

const TYPE_SAMPLES: { variant: AppTextVariant; label: string }[] = [
  { variant: 'display', label: 'Large heading' },
  { variant: 'heading', label: 'Screen heading' },
  { variant: 'section', label: 'Section heading' },
  { variant: 'cardTitle', label: 'Card title' },
  { variant: 'body', label: 'Body text for descriptions and details.' },
  { variant: 'caption', label: 'Caption · meta information' },
  { variant: 'overline', label: 'Overline label' },
  { variant: 'price', label: '৳1,200' },
];

const STATUSES: BadgeStatus[] = [
  'available',
  'booked',
  'pending',
  'confirmed',
  'active',
  'completed',
  'cancelled',
  'rejected',
  'verified',
  'maintenance',
];

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <View className="mt-10">
      <SectionHeader title={title} subtitle={subtitle} />
      {children}
    </View>
  );
}

export default function ShowcaseScreen() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BikeCategoryId>('sport');
  const [modal, setModal] = useState<'none' | 'confirm' | 'destructive'>('none');
  const [phone, setPhone] = useState('');
  const onboarding = useOnboarding();

  const { data: catalog } = useCatalog();
  const { data: bikes = [] } = useBikes();
  const categoryLabel = (id: BikeCategoryId) =>
    catalog?.categories.find((item) => item.id === id)?.label ?? id;
  const [featured, ...others] = bikes;

  return (
    <Screen>
      <CustomHeader title="Design system" subtitle="Development preview" />

      {/* Brand */}
      <View className="mt-2 rounded-xl border border-line bg-surface-secondary p-6">
        <BrandLogo size="lg" showTagline />
      </View>

      <Section title="Colour palette">
        <View className="flex-row flex-wrap justify-between">
          {SWATCHES.map((swatch) => (
            <View key={swatch.name} className="mb-4 w-[23%] items-center">
              <View
                className="h-14 w-full rounded-md border border-line"
                style={{ backgroundColor: swatch.value }}
              />
              <AppText variant="overline" tone="secondary" className="mt-2" numberOfLines={1}>
                {swatch.name}
              </AppText>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Typography" subtitle="Plus Jakarta Sans">
        {TYPE_SAMPLES.map(({ variant, label }) => (
          <View key={variant} className="mb-3 flex-row items-baseline justify-between">
            <AppText variant={variant} className="flex-1" numberOfLines={1}>
              {label}
            </AppText>
            <AppText variant="caption" tone="muted" className="ml-3">
              {typography[variant][0]}px
            </AppText>
          </View>
        ))}
      </Section>

      <Section title="Buttons">
        <PrimaryButton label="Book this bike" rightIcon={ArrowRight} />
        <SecondaryButton label="Contact owner" leftIcon={Phone} className="mt-3" />
        <Button variant="light" label="Light button" className="mt-3" />
        <View className="mt-3 flex-row">
          <PrimaryButton label="Loading" loading className="mr-3 flex-1" />
          <PrimaryButton label="Disabled" disabled className="flex-1" />
        </View>
        <View className="mt-3 flex-row items-center">
          <Button size="sm" variant="secondary" label="Small" className="mr-3" />
          <Button size="sm" variant="ghost" label="Ghost action" className="mr-3" />
          <Button size="sm" variant="destructive" label="Delete" leftIcon={Trash2} />
        </View>
      </Section>

      <Section title="Inputs">
        <SearchBar
          value={search}
          onChangeText={setSearch}
          onFilterPress={() => undefined}
          activeFilterCount={2}
        />
        <CustomInput
          className="mt-5"
          label="Mobile number"
          prefix="+880"
          placeholder="1712 345678"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          hint="We will send you a 6-digit code"
        />
        <CustomInput
          className="mt-5"
          label="Full name"
          leftIcon={ShieldCheck}
          defaultValue="A"
          error="Name must be at least 2 characters"
        />
        <CustomInput className="mt-5" label="Disabled" defaultValue="Not editable" editable={false} />
      </Section>

      <Section title="Categories" subtitle="Tap to select">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 20 }}>
          {(catalog?.categories ?? []).map((item) => (
            <CategoryCard
              key={item.id}
              label={item.label}
              tagline={item.tagline}
              icon={CATEGORY_ICONS[item.id]}
              models={(catalog?.models ?? [])
                .filter((model) => model.category === item.id)
                .map((model) => model.name)}
              selected={category === item.id}
              onPress={() => setCategory(item.id)}
            />
          ))}
        </ScrollView>
      </Section>

      <Section title="Bike cards" subtitle="Featured, compact and list layouts (sample data)">
        {featured ? (
          <BikeCard bike={featured} categoryLabel={categoryLabel(featured.model.category)} />
        ) : null}
        <View className="mt-3 flex-row" style={{ gap: 12 }}>
          {others.slice(0, 2).map((bike) => (
            <View key={bike.id} className="flex-1">
              <BikeCard bike={bike} variant="compact" categoryLabel={categoryLabel(bike.model.category)} />
            </View>
          ))}
        </View>
        {others.slice(2, 5).map((bike) => (
          <BikeCard
            key={bike.id}
            bike={bike}
            variant="list"
            categoryLabel={categoryLabel(bike.model.category)}
            className="mt-3"
          />
        ))}
      </Section>

      <Section title="Price, rating and status">
        <View className="rounded-lg border border-line bg-surface-card p-4">
          <View className="flex-row items-center justify-between">
            <PriceTag amount={180} unit="hour" size="sm" />
            <PriceTag amount={1200} unit="day" />
          </View>
          <PriceTag amount={7500} unit="week" size="lg" className="mt-3" />
          <View className="mt-4 flex-row items-center justify-between">
            <Rating value={4.8} reviewCount={126} />
            <Rating value={4.2} reviewCount={37} variant="stars" />
          </View>
        </View>
        <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
          {STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </View>
      </Section>

      <Section title="Loading skeletons">
        <BikeCardSkeleton />
        <View className="mt-4 flex-row items-center">
          <LoadingSkeleton width={48} height={48} radius={24} />
          <View className="ml-3 flex-1">
            <LoadingSkeleton width="70%" height={14} />
            <LoadingSkeleton width="45%" height={12} style={{ marginTop: 8 }} />
          </View>
        </View>
      </Section>

      <Section title="Empty state">
        <View className="rounded-lg border border-line bg-surface-card">
          <EmptyState
            icon={Motorbike}
            title="No bikes match"
            message="Try another category or widen your search area."
            actionLabel="Clear filters"
            onAction={() => undefined}
          />
        </View>
      </Section>

      <Section title="Confirmation modal">
        <SecondaryButton label="Open confirmation" onPress={() => setModal('confirm')} />
        <Button
          variant="destructive"
          label="Open destructive confirmation"
          leftIcon={Trash2}
          onPress={() => setModal('destructive')}
          className="mt-3"
        />
      </Section>

      <Section title="Onboarding" subtitle="Development helper">
        <SecondaryButton
          label="Reset onboarding"
          leftIcon={RotateCcw}
          onPress={() => onboarding.reset()}
        />
        <AppText variant="caption" className="mt-2">
          Shows the onboarding again. If you are signed in, sign out to see it.
        </AppText>
      </Section>

      <AppText variant="caption" tone="muted" className="mt-10 text-center">
        The bottom navigation is live on the main tabs.
      </AppText>

      <ConfirmationModal
        visible={modal === 'confirm'}
        icon={ShieldCheck}
        title="Confirm booking?"
        message="Yamaha FZ-S Fi V3 for 2 days. Helmets for rider and passenger are included."
        confirmLabel="Confirm"
        onConfirm={() => setModal('none')}
        onCancel={() => setModal('none')}
      />
      <ConfirmationModal
        visible={modal === 'destructive'}
        icon={Trash2}
        title="Remove listing?"
        message="This bike will no longer be visible to renters. You can list it again later."
        confirmLabel="Remove"
        destructive
        onConfirm={() => setModal('none')}
        onCancel={() => setModal('none')}
      />
    </Screen>
  );
}
