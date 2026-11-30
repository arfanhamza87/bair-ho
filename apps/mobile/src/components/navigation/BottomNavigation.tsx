import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

/**
 * Custom tab bar (pass to <Tabs tabBar={...}>). Each screen's icon and title come
 * from its normal `tabBarIcon` / `title` options.
 */
export function BottomNavigation({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row border-t border-line bg-surface-secondary px-2 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}>
      {state.routes.map((route, index) => {
        const options = descriptors[route.key]?.options;
        const focused = state.index === index;
        const label = options?.title ?? route.name;
        const color = focused ? colors.accent.DEFAULT : colors.content.muted;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options?.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            className="flex-1 items-center py-1">
            <View
              // Explicit radius (half the 32px height): some Android devices draw
              // very large "full" radii on translucent backgrounds as rectangles.
              style={{ borderRadius: 16 }}
              className={cn('h-8 w-14 items-center justify-center', focused && 'bg-accent-soft')}>
              {options?.tabBarIcon?.({ focused, color, size: 22 })}
            </View>
            <AppText
              variant="caption"
              weight={focused ? 'bold' : 'medium'}
              tone={focused ? 'primary' : 'secondary'}
              className="mt-1">
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
