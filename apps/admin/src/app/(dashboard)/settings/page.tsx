import { BOOKING_RULES, CANCELLATION_POLICY, COMMISSION_RATE, DEPOSIT_RATE, OWNER_RULES, REQUIRED_HELMETS } from '@bairho/shared';
import { Info } from 'lucide-react';
import type { Metadata } from 'next';

import { Card, CardHeader, DetailList } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatBDT, formatPercent } from '@/lib/format';
import { PLATFORM_FEES } from '@/lib/platform-settings';

export const metadata: Metadata = { title: 'Settings' };

const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="The rules BairHo runs on. The app and this dashboard use exactly these values." />

      <div className="mb-6 flex gap-3 rounded-[var(--radius-card)] border border-info/25 bg-info-soft p-4 text-sm text-info" role="note">
        <Info size={18} aria-hidden className="mt-0.5 shrink-0" />
        <p>These values are fixed in code for now. Editing them here comes with the backend milestone, together with real admin accounts and permissions.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Money" />
          <DetailList
            items={[
              { label: 'Commission (from the owner)', value: formatPercent(COMMISSION_RATE) },
              { label: 'Owner receives', value: formatPercent(1 - COMMISSION_RATE) },
              { label: 'Security deposit', value: `${formatPercent(DEPOSIT_RATE)} of the rental` },
              { label: 'Renter service fee', value: `${formatBDT(PLATFORM_FEES.serviceFee)} per booking` },
              { label: 'Delivery fee', value: formatBDT(PLATFORM_FEES.deliveryFee) },
              { label: 'Owner payouts', value: `Weekly to ${OWNER_RULES.payoutMethod}, every Monday` },
            ]}
          />
        </Card>
        <Card>
          <CardHeader title="Bookings" />
          <DetailList
            items={[
              { label: 'Handover hours', value: `${hour(BOOKING_RULES.openHour)} – ${hour(BOOKING_RULES.closeHour)}` },
              { label: 'Earliest pickup', value: `${BOOKING_RULES.minLeadMinutes} minutes from booking` },
              { label: 'Book up to', value: `${BOOKING_RULES.maxAdvanceDays} days ahead` },
              { label: 'Owner must answer within', value: `${OWNER_RULES.responseHours} hours (else full refund)` },
              { label: 'Helmets per booking', value: `${REQUIRED_HELMETS} (rider + passenger)` },
            ]}
          />
        </Card>
        <Card>
          <CardHeader title="Cancellations" />
          <DetailList
            items={[
              { label: `${CANCELLATION_POLICY.fullRefundHours}+ hours before pickup`, value: 'Full refund' },
              { label: `Within ${CANCELLATION_POLICY.fullRefundHours} hours`, value: `${formatPercent(CANCELLATION_POLICY.lateRefundRate)} of charges refunded` },
              { label: 'Security deposit', value: 'Always returned on cancellation' },
              { label: 'Owner share of a late cancel', value: `${formatPercent(1 - COMMISSION_RATE)} of the rental kept` },
            ]}
          />
        </Card>
        <Card>
          <CardHeader title="Admin access" />
          <DetailList
            items={[
              { label: 'Sign-in', value: 'Not built yet (preview)' },
              { label: 'Staff roles', value: 'Planned with the backend' },
              { label: 'Audit log', value: 'Planned with the backend' },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
