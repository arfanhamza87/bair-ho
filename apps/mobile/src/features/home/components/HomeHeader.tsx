import { Bell, ChevronDown, MapPin, UserRound } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, BrandLogo, IconButton } from '@/components/ui';
import { colors } from '@/theme';

interface HomeHeaderProps {
  locationLabel: string;
  onPressLocation: () => void;
  onPressNotifications: () => void;
  onPressAvatar: () => void;
  /** Signed-in user's initial; guests see a person icon. */
  avatarInitial?: string;
}

export function HomeHeader({
  locationLabel,
  onPressLocation,
  onPressNotifications,
  onPressAvatar,
  avatarInitial,
}: HomeHeaderProps) {
  return (
    <View className="px-5">
      <View className="flex-row items-center justify-between">
        <BrandLogo size="sm" />
        <View className="flex-row items-center">
          <IconButton icon={Bell} accessibilityLabel="Notifications" onPress={onPressNotifications} />
          {avatarInitial ? (
            <IconButton
              accessibilityLabel="Your profile"
              variant="accent"
              onPress={onPressAvatar}
              className="ml-2">
              <AppText variant="cardTitle" weight="bold">
                {avatarInitial}
              </AppText>
            </IconButton>
          ) : (
            <IconButton
              icon={UserRound}
              accessibilityLabel="Sign in or view profile"
              onPress={onPressAvatar}
              className="ml-2"
            />
          )}
        </View>
      </View>

      <Pressable
        onPress={onPressLocation}
        accessibilityRole="button"
        accessibilityLabel={`Location: ${locationLabel}. Change area`}
        hitSlop={8}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        className="mt-4 self-start">
        <AppText variant="overline" tone="muted">
          Renting in
        </AppText>
        <View className="mt-1 flex-row items-center">
          <MapPin size={16} color={colors.accent.DEFAULT} />
          <AppText variant="cardTitle" weight="bold" className="ml-1.5">
            {locationLabel}
          </AppText>
          <ChevronDown size={18} color={colors.content.secondary} style={{ marginLeft: 4 }} />
        </View>
      </Pressable>
    </View>
  );
}
