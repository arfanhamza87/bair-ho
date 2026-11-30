import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';

interface AuthSwitchLinkProps {
  prompt: string;
  action: string;
  onPress: () => void;
}

/** "New to BairHo? Create account" style link under auth forms. */
export function AuthSwitchLink({ prompt, action, onPress }: AuthSwitchLinkProps) {
  return (
    <View className="mt-5 flex-row items-center justify-center">
      <AppText variant="bodySm" tone="secondary">
        {prompt}{' '}
      </AppText>
      <Pressable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={action}
        hitSlop={12}
        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
        <AppText variant="bodySm" weight="bold" tone="accent">
          {action}
        </AppText>
      </Pressable>
    </View>
  );
}
