import type { Metadata } from 'next';

import { UsersView } from '@/features/users/UsersView';

export const metadata: Metadata = { title: 'Renters' };

export default function Page() {
  return <UsersView role="renter" />;
}
