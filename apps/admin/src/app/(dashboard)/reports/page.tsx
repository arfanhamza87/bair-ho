'use client';

import { CalendarCheck, CircleX, Clock, ThumbsUp } from 'lucide-react';
import { useMemo } from 'react';

import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { settleBooking } from '@/lib/finance';
import { formatBDT, formatPercent } from '@/lib/format';
import { useAdmin } from '@/lib/store';

interface Row {
  key: string;
  label: string;
  count: number;
  share: number;
  value?: number;
}

/** Share bar with the percentage written next to it (no colour-only meaning). */
function Share({ share }: { share: number }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-raised sm:block" aria-hidden>
        <div className="h-full rounded-full bg-series-1" style={{ width: `${Math.round(share * 100)}%` }} />
      </div>
      <span className="w-10 text-right tabular-nums">{formatPercent(share)}</span>
    </div>
  );
}

export default function ReportsPage() {
  const { state, lookups } = useAdmin();

  const report = useMemo(() => {
    const bookings = state.bookings;
    const decided = bookings.filter((b) => b.status !== 'pending');
    const ownerSaidYes = decided.filter((b) => !['rejected', 'expired'].includes(b.status)).length;
    const cancelled = bookings.filter((b) => b.status === 'cancelled').length;
    const trips = bookings.filter((b) => b.status === 'completed');
    const avgValue = trips.length ? trips.reduce((sum, b) => sum + b.quote.nonRefundableTotal, 0) / trips.length : 0;
    const dailyTrips = trips.filter((b) => b.period === 'day');
    const avgDays = dailyTrips.length ? dailyTrips.reduce((sum, b) => sum + b.quote.units, 0) / dailyTrips.length : 0;

    const group = (keyOf: (bookingIndex: number) => string, labelOf: (key: string) => string): Row[] => {
      const map = new Map<string, { count: number; value: number }>();
      trips.forEach((booking, index) => {
        const key = keyOf(index);
        const entry = map.get(key) ?? { count: 0, value: 0 };
        entry.count += 1;
        entry.value += settleBooking(booking).rentalValue;
        map.set(key, entry);
      });
      return [...map.entries()]
        .map(([key, entry]) => ({ key, label: labelOf(key), count: entry.count, value: entry.value, share: entry.count / Math.max(1, trips.length) }))
        .sort((a, b) => b.count - a.count);
    };

    const topBikes = group((i) => trips[i]!.listingId, (id) => {
      const listing = lookups.listings.get(id);
      return listing ? `${lookups.modelName(listing.modelId)} · ${listing.area}` : id;
    }).slice(0, 5);
    const cities = group((i) => lookups.listings.get(trips[i]!.listingId)?.city ?? 'Unknown', (city) => city);
    const periods = group((i) => trips[i]!.period, (p) => (p === 'hour' ? 'Hourly' : p === 'day' ? 'Daily' : 'Monthly'));

    const renters = state.users.filter((u) => u.role === 'renter');
    const verification: Row[] = (['verified', 'pending', 'unverified', 'rejected'] as const).map((status) => {
      const count = renters.filter((u) => u.verification === status).length;
      const label = { verified: 'Verified', pending: 'In review', unverified: 'Not submitted', rejected: 'Rejected' }[status];
      return { key: status, label, count, share: count / Math.max(1, renters.length) };
    });

    return {
      acceptance: ownerSaidYes / Math.max(1, decided.length),
      cancellation: cancelled / Math.max(1, bookings.length),
      avgValue,
      avgDays,
      topBikes,
      cities,
      periods,
      verification,
    };
  }, [state, lookups]);

  const countColumns = (header: string, withValue: boolean) => [
    { key: 'label', header, cell: (r: Row) => <span className="font-semibold">{r.label}</span> },
    { key: 'count', header: 'Trips', align: 'right' as const, cell: (r: Row) => <span className="tabular-nums">{r.count}</span> },
    ...(withValue ? [{ key: 'value', header: 'Rental value', align: 'right' as const, cell: (r: Row) => <span className="tabular-nums">{formatBDT(r.value ?? 0)}</span>, hideOnMobile: true }] : []),
    { key: 'share', header: 'Share', align: 'right' as const, cell: (r: Row) => <Share share={r.share} /> },
  ];

  return (
    <>
      <PageHeader title="Reports" description="How the marketplace is performing, from completed trips since launch (Jun 2026)." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Owner acceptance" value={formatPercent(report.acceptance)} icon={ThumbsUp} hint="Requests owners said yes to" />
        <StatCard label="Cancellation rate" value={formatPercent(report.cancellation)} icon={CircleX} hint="Cancelled by renters" />
        <StatCard label="Average trip value" value={formatBDT(report.avgValue)} icon={CalendarCheck} hint="Charges per trip, excl. deposit" />
        <StatCard label="Average daily rental" value={`${report.avgDays.toFixed(1)} days`} icon={Clock} hint="Length of daily rentals" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="xl:col-span-2">
          <CardHeader title="Most booked bikes" />
          <DataTable<Row> caption="Most booked bikes" rows={report.topBikes} rowKey={(r) => r.key} columns={countColumns('Bike', true)} />
        </Card>
        <Card>
          <CardHeader title="Trips by city" />
          <DataTable<Row> caption="Trips by city" rows={report.cities} rowKey={(r) => r.key} columns={countColumns('City', true)} />
        </Card>
        <Card>
          <CardHeader title="Trips by rental type" />
          <DataTable<Row> caption="Trips by rental type" rows={report.periods} rowKey={(r) => r.key} columns={countColumns('Type', false)} />
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Renter ID verification" description="Renters must be verified before their first trip." />
          <DataTable<Row>
            caption="Renter ID verification"
            rows={report.verification}
            rowKey={(r) => r.key}
            columns={[
              { key: 'label', header: 'Status', cell: (r) => <span className="font-semibold">{r.label}</span> },
              { key: 'count', header: 'Renters', align: 'right', cell: (r) => <span className="tabular-nums">{r.count}</span> },
              { key: 'share', header: 'Share', align: 'right', cell: (r) => <Share share={r.share} /> },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
