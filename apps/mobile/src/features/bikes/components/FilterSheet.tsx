import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import {
  AppText,
  BottomSheet,
  Button,
  CustomInput,
  FilterChip,
  PrimaryButton,
} from '@/components/ui';
import type { Bike } from '@/types/bike';

import type { Catalog } from '../api';
import {
  ENGINE_BANDS,
  RENTAL_PERIODS,
  searchBikes,
  type BikeFilters,
  type RentalPeriod,
} from '../search';

export interface FilterSheetProps {
  onClose: () => void;
  /** Filters when the sheet opened (the sheet edits a draft copy). */
  initial: BikeFilters;
  initialAreaId: string | null;
  catalog: Catalog;
  /** All bikes, to show a live result count. */
  bikes: readonly Bike[];
  onApply: (filters: BikeFilters, areaId: string | null) => void;
}

const PERIOD_UNIT: Record<RentalPeriod, string> = { hour: 'hour', day: 'day', month: 'month' };

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View className="mb-6">
      <AppText variant="cardTitle">{title}</AppText>
      {hint ? (
        <AppText variant="caption" className="mt-0.5">
          {hint}
        </AppText>
      ) : null}
      <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
        {children}
      </View>
    </View>
  );
}

const toggle = <T,>(list: T[] | undefined, value: T): T[] =>
  list?.includes(value) ? list.filter((item) => item !== value) : [...(list ?? []), value];

const parsePrice = (text: string): number | null => {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
};

/** Filter bottom sheet. Mount it only while open, so each opening starts from `initial`. */
export function FilterSheet({ onClose, initial, initialAreaId, catalog, bikes, onApply }: FilterSheetProps) {
  const [draft, setDraft] = useState<BikeFilters>(initial);
  const [areaId, setAreaId] = useState<string | null>(initialAreaId);
  const [minText, setMinText] = useState(initial.minPrice != null ? String(initial.minPrice) : '');
  const [maxText, setMaxText] = useState(initial.maxPrice != null ? String(initial.maxPrice) : '');

  const period = draft.period ?? 'day';
  const minPrice = parsePrice(minText);
  const maxPrice = parsePrice(maxText);
  const priceError =
    minPrice != null && maxPrice != null && minPrice > maxPrice
      ? 'Minimum price is higher than the maximum.'
      : null;

  const update = (patch: Partial<BikeFilters>) => setDraft((current) => ({ ...current, ...patch }));

  // Brands and models narrow down with the chosen category / brands.
  const categoryModels = catalog.models.filter(
    (model) => !draft.category || model.category === draft.category,
  );
  const brands = [...new Set(categoryModels.map((model) => model.brand))].sort();
  const models = categoryModels.filter(
    (model) => !draft.brands?.length || draft.brands.includes(model.brand),
  );

  const result: BikeFilters = { ...draft, minPrice, maxPrice, areaId };
  const count = searchBikes(bikes, result, catalog.categories).length;

  function reset() {
    setDraft({ query: draft.query, sort: draft.sort, period: 'day' });
    setAreaId(null);
    setMinText('');
    setMaxText('');
  }

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title="Filters"
      subtitle="Narrow down bikes by what matters to you."
      footer={
        <View className="flex-row">
          <Button variant="secondary" label="Reset" onPress={reset} className="mr-3" />
          <PrimaryButton
            label={count === 1 ? 'Show 1 bike' : `Show ${count} bikes`}
            disabled={Boolean(priceError)}
            onPress={() => {
              const { areaId: _area, ...filters } = result;
              onApply(filters, areaId);
            }}
            className="flex-1"
          />
        </View>
      }>
      <Section title="Rental period" hint="Prices, price filters and sorting use this period.">
        {RENTAL_PERIODS.map((option) => (
          <FilterChip
            key={option.id}
            label={option.label}
            selected={period === option.id}
            onPress={() => update({ period: option.id })}
          />
        ))}
      </Section>

      <View className="mb-6">
        <AppText variant="cardTitle">Price range</AppText>
        <AppText variant="caption" className="mt-0.5">
          Per {PERIOD_UNIT[period]}, in taka
        </AppText>
        <View className="mt-3 flex-row">
          <CustomInput
            label="Minimum"
            prefix="৳"
            placeholder="Any"
            keyboardType="number-pad"
            value={minText}
            onChangeText={setMinText}
            maxLength={7}
            className="mr-3 flex-1"
          />
          <CustomInput
            label="Maximum"
            prefix="৳"
            placeholder="Any"
            keyboardType="number-pad"
            value={maxText}
            onChangeText={setMaxText}
            maxLength={7}
            className="flex-1"
          />
        </View>
        {priceError ? (
          <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" className="mt-2">
            {priceError}
          </AppText>
        ) : null}
      </View>

      <Section title="Category">
        <FilterChip
          label="Any"
          selected={!draft.category}
          onPress={() => update({ category: null, modelIds: [] })}
        />
        {catalog.categories.map((category) => (
          <FilterChip
            key={category.id}
            label={category.label}
            selected={draft.category === category.id}
            onPress={() => update({ category: category.id, brands: [], modelIds: [] })}
          />
        ))}
      </Section>

      <Section title="Brand" hint="Choose one or more.">
        {brands.map((brand) => (
          <FilterChip
            key={brand}
            label={brand}
            selected={Boolean(draft.brands?.includes(brand))}
            onPress={() => update({ brands: toggle(draft.brands, brand), modelIds: [] })}
          />
        ))}
      </Section>

      <Section title="Model" hint="Choose one or more.">
        {models.map((model) => (
          <FilterChip
            key={model.id}
            label={model.name}
            selected={Boolean(draft.modelIds?.includes(model.id))}
            onPress={() => update({ modelIds: toggle(draft.modelIds, model.id) })}
          />
        ))}
      </Section>

      <Section title="Engine capacity">
        <FilterChip label="Any" selected={!draft.engine} onPress={() => update({ engine: null })} />
        {ENGINE_BANDS.map((band) => (
          <FilterChip
            key={band.id}
            label={band.label}
            selected={draft.engine === band.id}
            onPress={() => update({ engine: band.id })}
          />
        ))}
      </Section>

      <Section title="Location">
        <FilterChip label="Anywhere" selected={!areaId} onPress={() => setAreaId(null)} />
        {catalog.areas.map((area) => (
          <FilterChip
            key={area.id}
            label={area.city === 'Dhaka' ? area.name : `${area.name}, ${area.city}`}
            selected={areaId === area.id}
            onPress={() => setAreaId(area.id)}
          />
        ))}
      </Section>

      <Section title="Availability">
        <FilterChip
          label="Any"
          selected={!draft.availableOnly}
          onPress={() => update({ availableOnly: false })}
        />
        <FilterChip
          label="Available now"
          selected={Boolean(draft.availableOnly)}
          onPress={() => update({ availableOnly: true })}
        />
      </Section>
    </BottomSheet>
  );
}
