import Constants from 'expo-constants';
import { BellRing, Info, KeyRound, Languages, Tag } from 'lucide-react-native';
import { useEffect, useState } from 'react';

import { CustomHeader } from '@/components/navigation';
import { AppText, MenuGroup, MenuRow, Screen, SwitchRow } from '@/components/ui';
import { usePreferences } from '@/features/account/PreferencesProvider';
import { loadRememberMe, saveRememberMe } from '@/features/auth/remember-me';

export default function SettingsScreen() {
  const { preferences, update } = usePreferences();
  const [remember, setRemember] = useState(true);

  useEffect(() => {
    loadRememberMe().then(setRemember);
  }, []);

  return (
    <Screen>
      <CustomHeader title="Settings" showBack />

      <MenuGroup title="Notifications">
        <SwitchRow
          icon={BellRing}
          label="Booking updates"
          description="Confirmations, pickup reminders and trip updates"
          value={preferences.bookingUpdates}
          onValueChange={(value) => update({ bookingUpdates: value })}
        />
        <SwitchRow
          icon={Tag}
          label="Offers and news"
          description="Occasional discounts and new bikes near you"
          value={preferences.offers}
          onValueChange={(value) => update({ offers: value })}
        />
      </MenuGroup>
      <AppText variant="caption" tone="muted" className="ml-1 mt-2">
        Saved on this phone. Push notifications arrive in a later update.
      </AppText>

      <MenuGroup title="Account" className="mt-6">
        <SwitchRow
          icon={KeyRound}
          label="Keep me signed in"
          description="When off, you sign in again each time the app starts"
          value={remember}
          onValueChange={(value) => {
            setRemember(value);
            void saveRememberMe(value);
          }}
        />
      </MenuGroup>

      <MenuGroup title="App" className="mt-6">
        <MenuRow icon={Languages} label="Language" trailing={<AppText variant="bodySm" tone="secondary">English</AppText>} />
        <MenuRow
          icon={Info}
          label="App version"
          trailing={<AppText variant="bodySm" tone="secondary">{Constants.expoConfig?.version ?? '—'}</AppText>}
        />
      </MenuGroup>
    </Screen>
  );
}
