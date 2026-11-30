import { Bell } from 'lucide-react-native';

import { CustomHeader } from '@/components/navigation';
import { EmptyState, Screen } from '@/components/ui';

export default function NotificationsScreen() {
  return (
    <Screen>
      <CustomHeader title="Notifications" showBack />
      <EmptyState
        icon={Bell}
        title="No notifications yet"
        message="Booking updates, verification results and messages will appear here."
      />
    </Screen>
  );
}
