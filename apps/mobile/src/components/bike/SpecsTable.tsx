import { ExternalLink } from 'lucide-react-native';
import { Linking, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import type { BikeModel } from '@/types/bike';

const ABS_LABEL = { single: 'Single-channel', dual: 'Dual-channel' } as const;

/** Specification rows; unknown values show "—" rather than a guess. */
export function SpecsTable({ model }: { model: BikeModel }) {
  const specs = model.specs;
  const rows: { label: string; value?: string }[] = [
    { label: 'Engine', value: `${model.engineCc}cc` },
    { label: 'Max power', value: specs?.power },
    { label: 'Max torque', value: specs?.torque },
    { label: 'Kerb weight', value: specs?.weightKg ? `${specs.weightKg} kg` : undefined },
    { label: 'Fuel tank', value: specs?.fuelTankL ? `${specs.fuelTankL} L` : undefined },
    { label: 'ABS', value: specs?.abs ? ABS_LABEL[specs.abs] : undefined },
  ];

  return (
    <View>
      <View className="rounded-lg border border-line bg-surface-card px-4">
        {rows.map((row, index) => (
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
      <AppText variant="caption" tone="muted" className="mt-2">
        Published manufacturer and market figures; they may vary by version. “—” means no reliable
        figure was found.
      </AppText>
      {specs?.source ? (
        <Pressable
          onPress={() => Linking.openURL(specs.source.url)}
          accessibilityRole="link"
          accessibilityLabel={`Specification source: ${specs.source.label}`}
          hitSlop={8}
          className="mt-1 flex-row items-center self-start">
          <AppText variant="caption" tone="accent">
            Source: {specs.source.label}
          </AppText>
          <ExternalLink size={12} color={colors.accent.text} style={{ marginLeft: 4 }} />
        </Pressable>
      ) : null}
    </View>
  );
}
