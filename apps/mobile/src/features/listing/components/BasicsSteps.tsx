import { LISTING_RULES, OTHER_MODEL_ID, type ListingDraft, type ListingErrors } from '@bairho/shared';
import { Bike as BikeIcon, Mountain, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { CustomInput, FilterChip } from '@/components/ui';
import { colors } from '@/theme';
import type { BikeCategory, BikeModel } from '@/types/bike';

import { CONDITION_LABEL, FEATURE_OPTIONS } from '../content';
import { ChipWrap, ChoiceRow, FieldError, FieldLabel } from './FormParts';

export interface StepProps {
  draft: ListingDraft;
  errors: ListingErrors;
  onChange: (patch: Partial<ListingDraft>) => void;
}

const CATEGORY_ICON = { sport: Zap, naked: BikeIcon, adventure: Mountain } as const;

export function CategoryStep({ draft, errors, onChange, categories }: StepProps & { categories: readonly BikeCategory[] }) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
      {categories.map((category) => {
        const Icon = CATEGORY_ICON[category.id];
        return (
          <ChoiceRow
            key={category.id}
            title={category.label}
            subtitle={category.tagline}
            selected={draft.categoryId === category.id}
            // A different category clears the model chosen for the old one.
            onPress={() => onChange(draft.categoryId === category.id ? {} : { categoryId: category.id, modelId: null })}
            left={<Icon size={22} color={colors.accent.DEFAULT} />}
          />
        );
      })}
      <FieldError message={errors.categoryId} />
    </View>
  );
}

export function ModelStep({ draft, errors, onChange, models }: StepProps & { models: readonly BikeModel[] }) {
  const inCategory = models.filter((model) => model.category === draft.categoryId);
  const brands = [...new Set(inCategory.map((model) => model.brand))].sort();
  const [brand, setBrand] = useState<string | null>(null);
  const shown = brand ? inCategory.filter((model) => model.brand === brand) : inCategory;
  const isOther = draft.modelId === OTHER_MODEL_ID;

  return (
    <View>
      <ChipWrap>
        <FilterChip label="All brands" selected={brand === null} onPress={() => setBrand(null)} />
        {brands.map((item) => (
          <FilterChip key={item} label={item} selected={brand === item} onPress={() => setBrand(item)} />
        ))}
      </ChipWrap>

      <View accessibilityRole="radiogroup" className="mt-4" style={{ gap: 10 }}>
        {shown.map((model) => (
          <ChoiceRow
            key={model.id}
            title={`${model.brand} ${model.name}`}
            subtitle={`${model.engineCc}cc`}
            selected={draft.modelId === model.id}
            onPress={() => onChange({ modelId: model.id })}
          />
        ))}
        <ChoiceRow
          title="Other model"
          subtitle="My bike isn't in the list"
          selected={isOther}
          onPress={() => onChange({ modelId: OTHER_MODEL_ID })}
        />
      </View>
      <FieldError message={errors.modelId} />

      {isOther ? (
        <View className="mt-5" style={{ gap: 14 }}>
          <CustomInput
            label="Brand"
            placeholder="e.g. TVS"
            value={draft.customBrand}
            onChangeText={(customBrand) => onChange({ customBrand })}
            error={errors.customBrand}
            autoCapitalize="words"
            maxLength={40}
          />
          <CustomInput
            label="Model"
            placeholder="e.g. Apache RTR 160 4V"
            value={draft.customModel}
            onChangeText={(customModel) => onChange({ customModel })}
            error={errors.customModel}
            maxLength={60}
          />
          <CustomInput
            label="Engine size (cc)"
            placeholder="e.g. 160"
            value={draft.customEngineCc}
            onChangeText={(customEngineCc) => onChange({ customEngineCc })}
            error={errors.customEngineCc}
            keyboardType="number-pad"
            maxLength={4}
            hint="BairHo checks other models during approval."
          />
        </View>
      ) : null}
    </View>
  );
}

export function SpecsStep({ draft, errors, onChange }: StepProps) {
  const toggleFeature = (feature: string) =>
    onChange({
      features: draft.features.includes(feature)
        ? draft.features.filter((item) => item !== feature)
        : [...draft.features, feature],
    });

  return (
    <View style={{ gap: 18 }}>
      <View className="flex-row" style={{ gap: 12 }}>
        <CustomInput
          className="flex-1"
          label="Model year"
          placeholder="e.g. 2022"
          value={draft.year}
          onChangeText={(year) => onChange({ year })}
          error={errors.year}
          keyboardType="number-pad"
          maxLength={4}
        />
        <CustomInput
          className="flex-1"
          label="Odometer (km)"
          placeholder="e.g. 12500"
          value={draft.odometerKm}
          onChangeText={(odometerKm) => onChange({ odometerKm })}
          error={errors.odometerKm}
          keyboardType="number-pad"
          maxLength={7}
        />
      </View>

      <View>
        <FieldLabel>Transmission</FieldLabel>
        <ChipWrap>
          <FilterChip label="Manual" selected={draft.transmission === 'manual'} onPress={() => onChange({ transmission: 'manual' })} />
          <FilterChip label="Automatic" selected={draft.transmission === 'automatic'} onPress={() => onChange({ transmission: 'automatic' })} />
        </ChipWrap>
      </View>

      <View>
        <FieldLabel>Condition</FieldLabel>
        <ChipWrap>
          {(['excellent', 'good', 'fair'] as const).map((condition) => (
            <FilterChip
              key={condition}
              label={CONDITION_LABEL[condition]}
              selected={draft.condition === condition}
              onPress={() => onChange({ condition })}
            />
          ))}
        </ChipWrap>
        <FieldError message={errors.condition} />
      </View>

      <CustomInput
        label="Colour (optional)"
        placeholder="e.g. Racing blue"
        value={draft.colour}
        onChangeText={(colour) => onChange({ colour })}
        maxLength={30}
      />

      <View>
        <FieldLabel>Features (optional)</FieldLabel>
        <ChipWrap>
          {FEATURE_OPTIONS.map((feature) => (
            <FilterChip key={feature} label={feature} selected={draft.features.includes(feature)} onPress={() => toggleFeature(feature)} />
          ))}
        </ChipWrap>
      </View>

      <CustomInput
        label="Description"
        placeholder="Servicing, tyres, anything renters should know"
        value={draft.description}
        onChangeText={(description) => onChange({ description })}
        error={errors.description}
        hint={`${draft.description.trim().length}/${LISTING_RULES.descriptionMax}`}
        multiline
        textAlignVertical="top"
        inputClassName="min-h-28"
        maxLength={LISTING_RULES.descriptionMax}
      />
    </View>
  );
}
