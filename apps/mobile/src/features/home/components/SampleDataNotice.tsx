import { Info } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/** Shown while bikes come from development sample data, so nobody mistakes them for real listings. */
export function SampleDataNotice({ className }: { className?: string }) {
  return (
    <View
      accessible
      accessibilityRole="alert"
      className={`flex-row items-center rounded-md border border-warning/40 bg-warning-soft px-3 py-2 ${className ?? ''}`}>
      <Info size={16} color={colors.warning.DEFAULT} />
      <AppText variant="caption" tone="warning" className="ml-2 flex-1">
        Sample listings for preview. Real bikes appear once owners start listing.
      </AppText>
    </View>
  );
}
