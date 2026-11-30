import { router } from 'expo-router';
import { ChevronRight, CloudOff, Sparkles, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BikeCard, BikeCardSkeleton, CategoryCard } from '@/components/bike';
import { AppText, Button, EmptyState, LoadingSkeleton, Screen, SectionHeader } from '@/components/ui';
import { isDev } from '@/config/env';
import { CATEGORY_ICONS } from '@/constants/categories';
import { useAuth } from '@/features/auth/AuthProvider';
import { BIKE_DATA_SOURCE } from '@/features/bikes/api';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, openExplore } from '@/features/bikes/navigation';
import { featuredBikes } from '@/features/bikes/search';
import { HeroBanner } from '@/features/home/components/HeroBanner';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { HorizontalList } from '@/features/home/components/HorizontalList';
import { TrustList } from '@/features/home/components/InfoTiles';
import { SampleDataNotice } from '@/features/home/components/SampleDataNotice';
import { HOME_HIGHLIGHTS } from '@/features/home/content';
import { LocationPickerSheet } from '@/features/location/components/LocationPickerSheet';
import { useLocation } from '@/features/location/LocationProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { colors } from '@/theme';
import { areaLabel, type BikeCategoryId } from '@/types/bike';

/**
 * Home: a calm starting point. Searching and browsing live in Explore; Home
 * shows categories, a few featured bikes and why to ride with BairHo.
 */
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
  const area = areas.find((item) => item.id === areaId) ?? null;
  const categoryLabel = (id: BikeCategoryId) =>
    categories.find((category) => category.id === id)?.label ?? id;

  const isLoading = bikesQuery.isPending || catalog.isPending;
  const isError = bikesQuery.isError || catalog.isError;
  const featuredWidth = Math.min(width * 0.8, 340);
  const initial = profile?.full_name?.trim().charAt(0).toUpperCase();
  const featured = featuredBikes(bikesQuery.data ?? []);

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
        <HeroBanner onExplore={() => openExplore()} />
      </View>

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
          <View className="mt-9">
            <SectionHeader title="Categories" className="px-5" />
            <HorizontalList>
              {isLoading
                ? [0, 1, 2].map((key) => <LoadingSkeleton key={key} width={150} height={124} radius={16} />)
                : categories.map((category) => (
                    <CategoryCard
                      key={category.id}
                      label={category.label}
                      icon={CATEGORY_ICONS[category.id]}
                      modelCount={models.filter((model) => model.category === category.id).length}
                      onPress={() => openExplore({ category: category.id })}
                    />
                  ))}
            </HorizontalList>
          </View>

          {/* Featured */}
          <View className="mt-9">
            <SectionHeader
              title="Featured bikes"
              actionLabel="See all"
              onAction={() => openExplore()}
              className="mb-2 px-5"
            />
            {BIKE_DATA_SOURCE === 'sample' ? <SampleDataNotice className="mb-3 px-5" /> : null}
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
          </View>
        </>
      )}

      {/* Become an owner */}
      <View className="mt-9 px-5">
        <Pressable
          onPress={() => router.navigate('/list-bike')}
          accessibilityRole="button"
          accessibilityLabel="Become a bike owner. Earn from your motorcycle"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          className="flex-row items-center rounded-lg border border-accent/40 bg-accent-soft p-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-accent-strong">
            <Wallet size={20} color={colors.content.DEFAULT} />
          </View>
          <View className="ml-3 flex-1">
            <AppText variant="cardTitle">Own a bike? Earn with it</AppText>
            <AppText variant="bodySm" tone="secondary" className="mt-0.5">
              List it on BairHo in a few steps.
            </AppText>
          </View>
          <ChevronRight size={20} color={colors.content.secondary} />
        </Pressable>
      </View>

      {/* Why BairHo */}
      <View className="mt-9 px-5">
        <SectionHeader title="Why BairHo" />
        <TrustList items={HOME_HIGHLIGHTS} />
      </View>

      {isDev ? (
        <View className="mt-6 px-5">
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
