import { router } from 'expo-router';
import { CloudOff, Search, Sparkles, Wallet } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BikeCard, BikeCardSkeleton, CategoryCard } from '@/components/bike';
import {
  AppText,
  Button,
  EmptyState,
  FilterChip,
  LoadingSkeleton,
  PrimaryButton,
  Screen,
  SectionHeader,
} from '@/components/ui';
import { isDev } from '@/config/env';
import { CATEGORY_ICONS } from '@/constants/categories';
import { useAuth } from '@/features/auth/AuthProvider';
import { BIKE_DATA_SOURCE } from '@/features/bikes/api';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, openExplore } from '@/features/bikes/navigation';
import {
  featuredBikes,
  popularBikes,
  recentlyAddedBikes,
  recommendedBikes,
} from '@/features/bikes/search';
import { HeroBanner } from '@/features/home/components/HeroBanner';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { HorizontalList } from '@/features/home/components/HorizontalList';
import { FeatureGrid, TrustList } from '@/features/home/components/InfoTiles';
import { SampleDataNotice } from '@/features/home/components/SampleDataNotice';
import { QUICK_SEARCHES, SAFETY_ITEMS, WHY_BAIRHO } from '@/features/home/content';
import { LocationPickerSheet } from '@/features/location/components/LocationPickerSheet';
import { useLocation } from '@/features/location/LocationProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { colors } from '@/theme';
import { areaLabel, type BikeCategoryId } from '@/types/bike';

function Section({ children, className = 'mt-10' }: { children: ReactNode; className?: string }) {
  return <View className={className}>{children}</View>;
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const { areaId, setAreaId } = useLocation();
  const catalog = useCatalog();
  const bikesQuery = useBikes();
  const [pickerOpen, setPickerOpen] = useState(false);

  const categories = catalog.data?.categories ?? [];
  const models = catalog.data?.models ?? [];
  const areas = catalog.data?.areas ?? [];
  const bikes = bikesQuery.data ?? [];
  const area = areas.find((item) => item.id === areaId) ?? null;
  const categoryLabel = (id: BikeCategoryId) =>
    categories.find((category) => category.id === id)?.label ?? id;

  const isLoading = bikesQuery.isPending || catalog.isPending;
  const isError = bikesQuery.isError || catalog.isError;
  const featuredWidth = Math.min(width * 0.82, 360);
  const initial = profile?.full_name?.trim().charAt(0).toUpperCase();

  const featured = featuredBikes(bikes);
  const popular = popularBikes(bikes);
  const recent = recentlyAddedBikes(bikes);
  const recommended = recommendedBikes(bikes, area?.city ?? null);

  return (
    <Screen noPadding>
      <HomeHeader
        locationLabel={area ? areaLabel(area) : 'All of Bangladesh'}
        onPressLocation={() => setPickerOpen(true)}
        onPressNotifications={() => router.push('/notifications')}
        onPressAvatar={() => router.navigate('/profile')}
        avatarInitial={session ? initial : undefined}
      />

      <View className="mt-5 px-5">
        <HeroBanner onSearch={() => openExplore({ focus: '1' })} />
      </View>

      {/* Search */}
      <Section className="mt-6">
        <View className="px-5">
          <Pressable
            onPress={() => openExplore({ focus: '1' })}
            accessibilityRole="search"
            accessibilityLabel="Search by model, brand, category or location"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            className="h-14 flex-row items-center rounded-md border border-line bg-surface-card px-4">
            <Search size={20} color={colors.content.muted} />
            <AppText tone="muted" className="ml-3 flex-1" numberOfLines={1}>
              Model, brand, category or location
            </AppText>
          </Pressable>
        </View>
        <View className="mt-3">
          <HorizontalList gap={8}>
            {QUICK_SEARCHES.map((query) => (
              <FilterChip key={query} label={query} onPress={() => openExplore({ q: query })} />
            ))}
          </HorizontalList>
        </View>
      </Section>

      {BIKE_DATA_SOURCE === 'sample' ? <SampleDataNotice className="mx-5 mt-6" /> : null}

      {isError ? (
        <EmptyState
          icon={CloudOff}
          title="Couldn't load bikes"
          message="Check your internet connection and try again."
          actionLabel="Try again"
          onAction={() => {
            bikesQuery.refetch();
            catalog.refetch();
          }}
        />
      ) : (
        <>
          {/* Categories */}
          <Section>
            <SectionHeader
              title="Categories"
              subtitle="Pick your riding style"
              onAction={() => openExplore()}
              className="px-5"
            />
            <HorizontalList>
              {isLoading
                ? [0, 1, 2].map((key) => (
                    <LoadingSkeleton key={key} width={236} height={172} radius={16} />
                  ))
                : categories.map((category) => (
                    <CategoryCard
                      key={category.id}
                      label={category.label}
                      tagline={category.tagline}
                      icon={CATEGORY_ICONS[category.id]}
                      models={models
                        .filter((model) => model.category === category.id)
                        .map((model) => model.name)}
                      onPress={() => openExplore({ category: category.id })}
                    />
                  ))}
            </HorizontalList>
          </Section>

          {/* Featured */}
          <Section>
            <SectionHeader
              title="Featured bikes"
              subtitle="Hand-picked, verified and ready to ride"
              onAction={() => openExplore({ sort: 'recommended' })}
              className="px-5"
            />
            <HorizontalList>
              {isLoading
                ? [0, 1].map((key) => (
                    <View key={key} style={{ width: featuredWidth }}>
                      <BikeCardSkeleton />
                    </View>
                  ))
                : featured.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      categoryLabel={categoryLabel(bike.model.category)}
                      width={featuredWidth}
                      onPress={() => openBike(bike.id)}
                    />
                  ))}
            </HorizontalList>
          </Section>

          {/* Popular */}
          <Section>
            <SectionHeader
              title="Popular bikes"
              subtitle="Most-rented by riders"
              onAction={() => openExplore({ sort: 'popular' })}
              className="px-5"
            />
            <HorizontalList>
              {isLoading
                ? [0, 1, 2].map((key) => (
                    <LoadingSkeleton key={key} width={200} height={230} radius={16} />
                  ))
                : popular.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      variant="compact"
                      categoryLabel={categoryLabel(bike.model.category)}
                      width={200}
                      onPress={() => openBike(bike.id)}
                    />
                  ))}
            </HorizontalList>
          </Section>

          {/* Recently added */}
          <Section className="mt-10 px-5">
            <SectionHeader
              title="Recently added"
              subtitle="New on BairHo this week"
              onAction={() => openExplore({ sort: 'newest' })}
            />
            {isLoading
              ? [0, 1, 2].map((key) => (
                  <LoadingSkeleton key={key} height={120} radius={16} style={{ marginBottom: 12 }} />
                ))
              : recent.map((bike) => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    variant="list"
                    categoryLabel={categoryLabel(bike.model.category)}
                    onPress={() => openBike(bike.id)}
                    className="mb-3"
                  />
                ))}
          </Section>

          {/* Recommended */}
          <Section className="mt-7">
            <SectionHeader
              title="Recommended for you"
              subtitle={area ? `Top rated around ${area.city}` : 'Top rated across Bangladesh'}
              onAction={() => openExplore({ sort: 'recommended' })}
              className="px-5"
            />
            <HorizontalList>
              {isLoading
                ? [0, 1, 2].map((key) => (
                    <LoadingSkeleton key={key} width={200} height={230} radius={16} />
                  ))
                : recommended.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      variant="compact"
                      categoryLabel={categoryLabel(bike.model.category)}
                      width={200}
                      onPress={() => openBike(bike.id)}
                    />
                  ))}
            </HorizontalList>
          </Section>
        </>
      )}

      {/* Become an owner */}
      <Section className="mt-10 px-5">
        <View className="overflow-hidden rounded-xl border border-accent/50 bg-accent-soft p-5">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-accent-strong">
            <Wallet size={22} color={colors.content.DEFAULT} />
          </View>
          <AppText variant="section" className="mt-4">
            Become a bike owner
          </AppText>
          <AppText tone="secondary" className="mt-2">
            Your motorcycle can earn while you are not riding it. Set your own price and approve
            every booking.
          </AppText>
          <PrimaryButton
            label="List your bike"
            onPress={() => router.navigate('/list-bike')}
            className="mt-5"
          />
        </View>
      </Section>

      {/* Why BairHo */}
      <Section className="mt-10 px-5">
        <SectionHeader title="Why choose BairHo?" />
        <FeatureGrid items={WHY_BAIRHO} />
      </Section>

      {/* Safety */}
      <Section className="mt-10 px-5">
        <SectionHeader title="Safety and trust" subtitle="Safety comes first on every ride" />
        <TrustList items={SAFETY_ITEMS} />
      </Section>

      {isDev ? (
        <View className="mt-8 px-5">
          <Button
            variant="ghost"
            size="sm"
            label="Open design showcase (dev)"
            leftIcon={Sparkles}
            onPress={() => router.push('/showcase')}
          />
        </View>
      ) : null}

      <LocationPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        areas={areas}
        selectedAreaId={areaId}
        onSelect={setAreaId}
      />
    </Screen>
  );
}
