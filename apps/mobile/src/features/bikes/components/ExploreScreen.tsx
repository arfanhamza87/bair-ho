import { ArrowUpDown, Check, CloudOff, MapPin, SearchX, X } from 'lucide-react-native';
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
  SectionHeader,
} from '@/components/ui';
import { useBikes, useCatalog } from '@/features/bikes/hooks';
import { openBike, type ExploreParams } from '@/features/bikes/navigation';
import {
  countActiveFilters,
  popularBikes,
  recommendedBikes,
  searchBikes,
  SORT_OPTIONS,
  type BikeFilters,
} from '@/features/bikes/search';
import { HorizontalList } from '@/features/home/components/HorizontalList';
import { useLocation } from '@/features/location/LocationProvider';
import { colors } from '@/theme';
import type { BikeCategoryId } from '@/types/bike';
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
  const chips = activeFilterChips(filters, catalog.data);
  const hasQuery = Boolean(filters.query?.trim());
  const showDiscovery = !hasQuery && activeCount === 0;
  const isLoading = bikesQuery.isPending || catalog.isPending;
  const sortLabel = SORT_OPTIONS.find((option) => option.id === filters.sort)?.label ?? 'Sort';

  const update = (patch: Partial<BikeFilters>) => setFilters((current) => ({ ...current, ...patch }));

  function clearAll() {
    setFilters((current) => ({ ...initialFilters({}), sort: current.sort, period: current.period }));
    setAreaId(null);
  }

  const renderCard = (bike: (typeof results)[number], variant: 'list' | 'compact') => (
    <BikeCard
      key={bike.id}
      bike={bike}
      variant={variant}
      priceUnit={period}
      categoryLabel={categoryLabel(bike.model.category)}
      onPress={() => openBike(bike.id)}
      width={variant === 'compact' ? 200 : undefined}
      className={variant === 'list' ? 'mb-3' : undefined}
    />
  );

  return (
    <Screen>
      <AppText variant="heading">Explore</AppText>
      <AppText tone="secondary" className="mt-1">
        Find the right motorcycle for your ride.
      </AppText>

      <SearchBar
        className="mt-5"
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
            {chips
              .filter((chip) => chip.key !== 'category')
              .map((chip) => (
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
        <View className="mt-6">
          {[0, 1, 2, 3].map((key) => (
            <LoadingSkeleton key={key} height={120} radius={16} style={{ marginBottom: 12 }} />
          ))}
        </View>
      ) : (
        <>
          {showDiscovery ? (
            <>
              <View className="mt-8">
                <SectionHeader title="Recommended for you" subtitle="Top rated and ready to ride" />
                <View className="-mx-5">
                  <HorizontalList>
                    {recommendedBikes(bikes, null).map((bike) => renderCard(bike, 'compact'))}
                  </HorizontalList>
                </View>
              </View>
              <View className="mt-8">
                <SectionHeader title="Popular motorcycles" subtitle="Most-rented by riders" />
                <View className="-mx-5">
                  <HorizontalList>
                    {popularBikes(bikes).map((bike) => renderCard(bike, 'compact'))}
                  </HorizontalList>
                </View>
              </View>
            </>
          ) : null}

          {/* Result count + sort */}
          <View className="mb-3 mt-8 flex-row items-center justify-between">
            <View>
              {showDiscovery ? (
                <AppText variant="section">All motorcycles</AppText>
              ) : (
                <AppText variant="section">Results</AppText>
              )}
              <AppText variant="bodySm" tone="secondary" accessibilityLiveRegion="polite">
                {results.length === 1 ? '1 bike' : `${results.length} bikes`}
              </AppText>
            </View>
            <Pressable
              onPress={() => setSortOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Sort: ${sortLabel}. Change sorting`}
              hitSlop={10}
              className="flex-row items-center rounded-full border border-line bg-surface-card px-3 py-2">
              <ArrowUpDown size={15} color={colors.accent.text} />
              <AppText variant="bodySm" weight="semibold" className="ml-1.5">
                {sortLabel}
              </AppText>
            </Pressable>
          </View>

          {results.length === 0 ? (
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
          ) : (
            results.map((bike) => renderCard(bike, 'list'))
          )}
        </>
      )}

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
