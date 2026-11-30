import { View } from 'react-native';

import { AppText, EmptyState, Screen } from '@/components/ui';

export default function ExploreScreen() {
  return (
    <Screen>
      <View className="mb-2">
        <AppText variant="caption" className="font-semibold uppercase tracking-widest text-primary-600">
          BairHo
        </AppText>
        <AppText variant="display" className="mt-1">
          Find your ride
        </AppText>
        <AppText variant="bodyLg" className="mt-2 text-ink-500">
          Rent verified motorcycles from trusted owners near you.
        </AppText>
      </View>
      <EmptyState
        icon="bicycle-outline"
        title="No bikes listed yet"
        message="Available motorcycles will appear here once owners start listing them."
      />
    </Screen>
  );
}
