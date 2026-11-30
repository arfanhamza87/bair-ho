import { Tabs } from 'expo-router';
import {
  CalendarDays,
  CirclePlus,
  Compass,
  House,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import type { ColorValue } from 'react-native';

import { BottomNavigation } from '@/components/navigation';
import { colors } from '@/theme';

function tabIcon(Icon: LucideIcon) {
  function TabBarIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    const iconColor = typeof color === 'string' ? color : colors.content.muted;
    return <Icon size={22} color={iconColor} strokeWidth={focused ? 2.4 : 2} />;
  }
  return TabBarIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.surface.DEFAULT },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: tabIcon(Compass) }} />
      <Tabs.Screen
        name="bookings"
        options={{ title: 'Bookings', tabBarIcon: tabIcon(CalendarDays) }}
      />
      <Tabs.Screen
        name="list-bike"
        options={{ title: 'List Bike', tabBarIcon: tabIcon(CirclePlus) }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon(UserRound) }} />
    </Tabs>
  );
}
