import { ArrowUpDown, Check, CloudOff, MapPin, SearchX, X } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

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
import { countActiveFilters, searchBikes, SORT_OPTIONS, type BikeFilters } from '@/features/bikes/search';
import { HorizontalList } from '@/features/home/components/HorizontalList';
import { useLocation } from '@/features/location/LocationProvider';
import { colors } from '@/theme';
import type { Bike, BikeCategoryId } from '@/types/bike';
import { cn } from '@/utils/cn';

import { activeFilterChips } from '../filter-chips';
import { FilterSheet } from './FilterSheet';

function initialFilters(initial: ExploreParams): BikeFilters {
  return {
    query: initial.q ?? '',
    category: initial.category ?? null,
    modelIds: initial.model ? [initial.model] : [],
    sort: initial.sort ?? 'recommended',
    period: 'day',
  };
}

/** Explore: search, category tabs, filters and one results list. */
export function ExploreScreen({ initial }: { initial: ExploreParams }) {
  const catalog = useCatalog();
  const bikesQuery = useBikes();
  const { areaId, setAreaId } = useLocation();

  const [filters, setFilters] = useState<BikeFilters>(() => initialFilters(initial));
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const categories = catalog.data?.categories ?? [];
  const areas = catalog.data?.areas ?? [];
  const bikes = bikesQuery.data ?? [];
  const area = areas.find((item) => item.id === areaId) ?? null;
  const period = filters.period ?? 'day';
  const categoryLabel = (id: BikeCategoryId) =>
    categories.find((item) => item.id === id)?.label ?? id;

  const full: BikeFilters = { ...filters, areaId };
  const results = searchBikes(bikes, full, categories);
  const activeCount = countActiveFilters(full);
  const chips = activeFilterChips(filters, catalog.data).filter((chip) => chip.key !== 'category');
  const hasQuery = Boolean(filters.query?.trim());
  const isLoading = bikesQuery.isPending || catalog.isPending;
  const sortLabel = SORT_OPTIONS.find((option) => option.id === filters.sort)?.label ?? 'Sort';

  const update = (patch: Partial<BikeFilters>) => setFilters((current) => ({ ...current, ...patch }));

  function clearAll() {
    setFilters((current) => ({ ...initialFilters({}), sort: current.sort, period: current.period }));
    setAreaId(null);
  }

  const renderCard = ({ item: bike }: { item: Bike }) => (
    <BikeCard
      bike={bike}
      variant="list"
      priceUnit={period}
      categoryLabel={categoryLabel(bike.model.category)}
      onPress={() => openBike(bike.id)}
      className="mb-3"
    />
  );

  const ready = !isLoading && !catalog.isError && !bikesQuery.isError;

  // Everything above the results scrolls with them as the list header. The list only
  // draws the cards near the screen, so it stays fast with hundreds of listings.
  const header = (
    <>
      <AppText variant="heading">Explore</AppText>

      <SearchBar
        className="mt-4"
        value={filters.query ?? ''}
        onChangeText={(text) => update({ query: text })}
        placeholder="Search R15, Gixxer, NX200, V-Strom…"
        autoFocus={initial.focus === '1'}
        onFilterPress={() => setFilterOpen(true)}
        activeFilterCount={activeCount}
      />

      {/* Category tabs */}
      <View className="-mx-5 mt-4">
        <HorizontalList gap={8}>
          <FilterChip
            label="All"
            selected={!filters.category}
            onPress={() => update({ category: null, modelIds: [] })}
          />
          {categories.map((item) => (
            <FilterChip
              key={item.id}
              label={item.label}
              selected={filters.category === item.id}
              onPress={() =>
                update({
                  category: filters.category === item.id ? null : item.id,
                  brands: [],
                  modelIds: [],
                })
              }
            />
          ))}
        </HorizontalList>
      </View>

      {/* Active filters */}
      {chips.length > 0 || area ? (
        <View className="-mx-5 mt-3">
          <HorizontalList gap={8}>
            {area ? (
              <FilterChip
                label={area.name}
                icon={MapPin}
                trailingIcon={X}
                selected
                onPress={() => setAreaId(null)}
                accessibilityHint="Removes this filter"
              />
            ) : null}
            {chips.map((chip) => (
              <FilterChip
                key={chip.key}
                label={chip.label}
                trailingIcon={X}
                selected
                onPress={() => setFilters((current) => chip.remove(current))}
                accessibilityHint="Removes this filter"
              />
            ))}
            <Pressable
              onPress={clearAll}
              accessibilityRole="button"
              accessibilityLabel="Clear filters"
              hitSlop={8}
              className="min-h-10 justify-center px-2">
              <AppText variant="bodySm" weight="semibold" tone="accent">
                Clear filters
              </AppText>
            </Pressable>
          </HorizontalList>
        </View>
      ) : null}

      {ready ? (
        <View className="mb-3 mt-5 flex-row items-center justify-between">
          <AppText variant="bodySm" weight="semibold" tone="secondary" accessibilityLiveRegion="polite">
            {results.length === 1 ? '1 bike' : `${results.length} bikes`}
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
      ) : null}
    </>
  );

  const emptyBody =
    catalog.isError || bikesQuery.isError ? (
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
      <View className="mt-6">
        {[0, 1, 2, 3].map((key) => (
          <LoadingSkeleton key={key} height={110} radius={16} style={{ marginBottom: 12 }} />
        ))}
      </View>
    ) : (
      <EmptyState
        icon={SearchX}
        title="No bikes match"
        message="Try another model, widen the price range or remove a filter."
        actionLabel={hasQuery || activeCount > 0 ? 'Clear filters' : undefined}
        onAction={
          hasQuery || activeCount > 0
            ? () => {
                clearAll();
                update({ query: '' });
              }
            : undefined
        }
      />
    );

  return (
    <Screen scroll={false} noPadding>
      <FlatList
        testID="explore-results"
        data={ready ? results : []}
        keyExtractor={(bike) => bike.id}
        renderItem={renderCard}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyBody}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={7}
      />

      <BottomSheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort by">
        {SORT_OPTIONS.map((option) => {
          const selected = option.id === filters.sort;
          return (
            <Pressable
              key={option.id}
              onPress={() => {
                update({ sort: option.id });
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

      {filterOpen && catalog.data ? (
        <FilterSheet
          onClose={() => setFilterOpen(false)}
          initial={filters}
          initialAreaId={areaId}
          catalog={catalog.data}
          bikes={bikes}
          onApply={(next, nextArea) => {
            setFilters(next);
            setAreaId(nextArea);
            setFilterOpen(false);
          }}
        />
      ) : null}
    </Screen>
  );
}
