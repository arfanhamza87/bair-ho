import type { Metadata } from 'next';

import { UsersView } from '@/features/users/UsersView';

export const metadata: Metadata = { title: 'Bike Owners' };

export default function Page() {
  return <UsersView role="owner" />;
}
