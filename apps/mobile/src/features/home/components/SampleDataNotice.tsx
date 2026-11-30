import { Info } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

/** Subtle one-line note while bikes come from development sample data. */
export function SampleDataNotice({ className }: { className?: string }) {
  return (
    <View accessible className={cn('flex-row items-center', className)}>
      <Info size={13} color={colors.warning.DEFAULT} />
      <AppText variant="caption" tone="warning" className="ml-1.5">
        Sample listings for preview
      </AppText>
    </View>
  );
}
