import { AppShell } from '@/components/layout/AppShell';
import { AdminStoreProvider } from '@/lib/store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminStoreProvider>
      <AppShell>{children}</AppShell>
    </AdminStoreProvider>
  );
}
