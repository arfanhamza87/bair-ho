import { ExternalLink } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { colors } from '@/theme';
import type { Bike, BikeCondition } from '@/types/bike';

const ABS_LABEL = { single: 'Single-channel', dual: 'Dual-channel' } as const;
const CONDITION_LABEL: Record<BikeCondition, string> = { excellent: 'Excellent', good: 'Good', fair: 'Fair' };

interface Row {
  label: string;
  value?: string;
  /** Shown before "Show all details". */
  primary?: boolean;
}

function rowsFor(bike: Bike, categoryLabel: string): Row[] {
  const specs = bike.model.specs;
  return [
    { label: 'Engine', value: `${bike.model.engineCc}cc`, primary: true },
    { label: 'Year', value: String(bike.year), primary: true },
    { label: 'Transmission', value: bike.transmission === 'automatic' ? 'Automatic' : 'Manual', primary: true },
    ...(bike.odometerKm !== undefined
      ? [{ label: 'Mileage (odometer)', value: `${bike.odometerKm.toLocaleString('en-US')} km`, primary: true }]
      : []),
    { label: 'Condition', value: CONDITION_LABEL[bike.condition], primary: true },
    { label: 'Max power', value: specs?.power, primary: true },
    { label: 'Brand', value: bike.model.brand },
    { label: 'Model', value: bike.model.name },
    { label: 'Category', value: categoryLabel },
    { label: 'Max torque', value: specs?.torque },
    { label: 'Kerb weight', value: specs?.weightKg ? `${specs.weightKg} kg` : undefined },
    { label: 'Fuel tank', value: specs?.fuelTankL ? `${specs.fuelTankL} L` : undefined },
    { label: 'ABS', value: specs?.abs ? ABS_LABEL[specs.abs] : undefined },
  ];
}

/**
 * Bike details and specifications in one list. Shows the key rows first;
 * unknown specs show "—" rather than a guess.
 */
export function BikeInfoCard({ bike, categoryLabel }: { bike: Bike; categoryLabel: string }) {
  const [expanded, setExpanded] = useState(false);
  const rows = rowsFor(bike, categoryLabel);
  const shown = expanded ? rows : rows.filter((row) => row.primary);
  const hiddenCount = rows.length - rows.filter((row) => row.primary).length;
  const source = bike.model.specs?.source;

  return (
    <View>
      <View className="rounded-lg border border-line bg-surface-card px-4">
        {shown.map((row, index) => (
          <View
            key={row.label}
            accessible
            accessibilityLabel={`${row.label}: ${row.value ?? 'not available'}`}
            className={`flex-row items-center justify-between py-3 ${index > 0 ? 'border-t border-line' : ''}`}>
            <AppText variant="bodySm" tone="secondary">
              {row.label}
            </AppText>
            <AppText variant="bodySm" weight="semibold" tone={row.value ? 'primary' : 'muted'}>
              {row.value ?? '—'}
            </AppText>
          </View>
        ))}
      </View>

      <Button
        variant="ghost"
        size="sm"
        label={expanded ? 'Show fewer details' : `Show all details (${hiddenCount} more)`}
        onPress={() => setExpanded((value) => !value)}
        className="mt-1 self-start"
      />

      {expanded ? (
        <View className="mt-1">
          <AppText variant="caption" tone="muted">
            Published manufacturer and market figures; they may vary by version. “—” means no
            reliable figure was found.
          </AppText>
          {source ? (
            <Pressable
              onPress={() => Linking.openURL(source.url)}
              accessibilityRole="link"
              accessibilityLabel={`Specification source: ${source.label}`}
              hitSlop={8}
              className="mt-1 flex-row items-center self-start">
              <AppText variant="caption" tone="accent">
                Source: {source.label}
              </AppText>
              <ExternalLink size={12} color={colors.accent.text} style={{ marginLeft: 4 }} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
