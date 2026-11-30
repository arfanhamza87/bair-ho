import { ArrowUpDown, Check, ChevronDown, CloudOff, MapPin, SearchX } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BikeCard } from '@/components/bike';
import {
  AppText,
  BottomSheet,
  EmptyState,
  FilterChip,
  LoadingSkeleton,
  Screen,
  SearchBar,
} from '@/components/ui';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, type ExploreParams } from '@/features/bikes/navigation';
import { searchBikes, SORT_OPTIONS, type BikeSort } from '@/features/bikes/search';
import { HorizontalList } from '@/features/home/components/HorizontalList';
import { LocationPickerSheet } from '@/features/location/components/LocationPickerSheet';
import { useLocation } from '@/features/location/LocationProvider';
import { colors } from '@/theme';
import type { BikeCategoryId } from '@/types/bike';
import { cn } from '@/utils/cn';

export function ExploreScreen({ initial }: { initial: ExploreParams }) {
  const catalog = useCatalog();
  const bikesQuery = useBikes();
  const { areaId, setAreaId } = useLocation();

  const [query, setQuery] = useState(initial.q ?? '');
  const [category, setCategory] = useState<BikeCategoryId | null>(initial.category ?? null);
  const [modelId, setModelId] = useState<string | null>(initial.model ?? null);
  const [sort, setSort] = useState<BikeSort>(initial.sort ?? 'recommended');
  const [sortOpen, setSortOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);

  const categories = catalog.data?.categories ?? [];
  const models = catalog.data?.models ?? [];
  const areas = catalog.data?.areas ?? [];
  const area = areas.find((item) => item.id === areaId) ?? null;
  const categoryModels = category ? models.filter((model) => model.category === category) : [];
  const categoryLabel = (id: BikeCategoryId) =>
    categories.find((item) => item.id === id)?.label ?? id;

  const results = searchBikes(
    bikesQuery.data ?? [],
    { query, category, modelId, areaId, sort },
    categories,
  );
  const isLoading = bikesQuery.isPending || catalog.isPending;
  const hasFilters = Boolean(query || category || modelId || areaId);
  const sortLabel = SORT_OPTIONS.find((option) => option.id === sort)?.label ?? 'Sort';

  function selectCategory(next: BikeCategoryId | null) {
    setCategory(next);
    setModelId(null);
  }

  function clearFilters() {
    setQuery('');
    selectCategory(null);
    setAreaId(null);
  }

  return (
    <Screen>
      <AppText variant="heading">Explore</AppText>
      <AppText tone="secondary" className="mt-1">
        Search by model, brand, category or location.
      </AppText>

      <SearchBar
        className="mt-5"
        value={query}
        onChangeText={setQuery}
        placeholder="e.g. R15, Suzuki, Adventure, Mirpur"
        autoFocus={initial.focus === '1'}
      />

      {/* Area + categories */}
      <View className="-mx-5 mt-4">
        <HorizontalList gap={8}>
          <FilterChip
            label={area ? area.name : 'Anywhere'}
            icon={MapPin}
            trailingIcon={ChevronDown}
            selected={Boolean(area)}
            onPress={() => setAreaOpen(true)}
          />
          <FilterChip label="All bikes" selected={!category} onPress={() => selectCategory(null)} />
          {categories.map((item) => (
            <FilterChip
              key={item.id}
              label={item.label}
              selected={category === item.id}
              onPress={() => selectCategory(category === item.id ? null : item.id)}
            />
          ))}
        </HorizontalList>
      </View>

      {/* Models of the selected category */}
      {categoryModels.length > 0 ? (
        <View className="-mx-5 mt-3">
          <HorizontalList gap={8}>
            <FilterChip label="All models" selected={!modelId} onPress={() => setModelId(null)} />
            {categoryModels.map((model) => (
              <FilterChip
                key={model.id}
                label={model.name}
                selected={modelId === model.id}
                onPress={() => setModelId(modelId === model.id ? null : model.id)}
              />
            ))}
          </HorizontalList>
        </View>
      ) : null}

      {/* Result count + sort */}
      <View className="mb-3 mt-6 flex-row items-center justify-between">
        <AppText variant="bodySm" weight="semibold" tone="secondary" accessibilityLiveRegion="polite">
          {isLoading ? 'Loading bikes…' : `${results.length} ${results.length === 1 ? 'bike' : 'bikes'}`}
        </AppText>
        <Pressable
          onPress={() => setSortOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Sort: ${sortLabel}. Change sorting`}
          hitSlop={10}
          className="flex-row items-center">
          <ArrowUpDown size={15} color={colors.accent.text} />
          <AppText variant="bodySm" weight="semibold" tone="accent" className="ml-1.5">
            {sortLabel}
          </AppText>
        </Pressable>
      </View>

      {catalog.isError || bikesQuery.isError ? (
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
      ) : isLoading ? (
        [0, 1, 2, 3].map((key) => (
          <LoadingSkeleton key={key} height={120} radius={16} style={{ marginBottom: 12 }} />
        ))
      ) : results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No bikes match"
          message="Try another model or category, or search anywhere in Bangladesh."
          actionLabel={hasFilters ? 'Clear filters' : undefined}
          onAction={hasFilters ? clearFilters : undefined}
        />
      ) : (
        results.map((bike) => (
          <BikeCard
            key={bike.id}
            bike={bike}
            variant="list"
            categoryLabel={categoryLabel(bike.model.category)}
            onPress={() => openBike(bike.id)}
            className="mb-3"
          />
        ))
      )}

      <BottomSheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort bikes">
        {SORT_OPTIONS.map((option) => {
          const selected = option.id === sort;
          return (
            <Pressable
              key={option.id}
              onPress={() => {
                setSort(option.id);
                setSortOpen(false);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={option.label}
              className={cn(
                'mb-2 min-h-12 flex-row items-center rounded-md border px-4',
                selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
              )}>
              <AppText weight={selected ? 'bold' : 'medium'} className="flex-1">
                {option.label}
              </AppText>
              {selected ? <Check size={18} color={colors.accent.DEFAULT} /> : null}
            </Pressable>
          );
        })}
      </BottomSheet>

      <LocationPickerSheet
        visible={areaOpen}
        onClose={() => setAreaOpen(false)}
        areas={areas}
        selectedAreaId={areaId}
        onSelect={setAreaId}
      />
    </Screen>
  );
}
