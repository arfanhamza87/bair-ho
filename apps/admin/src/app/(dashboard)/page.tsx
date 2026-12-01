'use client';

import { Bike, Briefcase, CalendarCheck, CircleDollarSign, ClipboardCheck, Gauge, UserRound, Users } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { MoneyBarChart } from '@/components/charts/MoneyBarChart';
import { StatusBadge } from '@/components/ui/Badge';
import { LinkButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { DEMO_NOW } from '@/lib/demo-clock';
import { financeTotals, monthlyFinance } from '@/lib/finance';
import { formatBDT, formatCount, formatDate, formatDateTime, formatMonth, monthKey } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import type { Booking } from '@/lib/types';

export default function OverviewPage() {
  const { state, lookups } = useAdmin();

  const stats = useMemo(() => {
    const owners = state.users.filter((user) => user.role === 'owner').length;
    const pendingListings = state.listings.filter((listing) => listing.status === 'pending').length;
    const pendingVerifications = state.users.filter((user) => user.verification === 'pending').length;
    return {
      users: state.users.length,
      owners,
      renters: state.users.length - owners,
      bikes: state.listings.filter((listing) => listing.status === 'approved').length,
      bookings: state.bookings.length,
      revenue: financeTotals(state.bookings).platformRevenue,
      pendingListings,
      pendingVerifications,
      activeRentals: state.bookings.filter((booking) => booking.status === 'active').length,
      openDisputes: state.disputes.filter((dispute) => dispute.status !== 'resolved').length,
    };
  }, [state]);

  const chartData = useMemo(
    () => monthlyFinance(state.bookings, '2026-06', monthKey(DEMO_NOW)).map((row) => ({ month: formatMonth(row.month).split(' ')[0] ?? row.month, rentalValue: row.rentalValue })),
    [state.bookings],
  );

  const pending = state.listings.filter((listing) => listing.status === 'pending').slice(0, 4);
  const recent = state.bookings.slice(0, 6);

  return (
    <>
      <PageHeader title="Overview" description={`How BairHo is doing today, ${formatDate(DEMO_NOW)}.`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total users" value={formatCount(stats.users)} icon={Users} href="/users" />
        <StatCard label="Bike owners" value={formatCount(stats.owners)} icon={Briefcase} href="/owners" />
        <StatCard label="Renters" value={formatCount(stats.renters)} icon={UserRound} href="/renters" />
        <StatCard label="Motorcycles live" value={formatCount(stats.bikes)} icon={Bike} hint="Approved listings" href="/listings" />
        <StatCard label="Total bookings" value={formatCount(stats.bookings)} icon={CalendarCheck} hint="Since June 2026" href="/bookings" />
        <StatCard label="Revenue" value={formatBDT(stats.revenue)} icon={CircleDollarSign} hint="BairHo's share after owner payouts" href="/payments" />
        <StatCard
          label="Pending approvals"
          value={formatCount(stats.pendingListings + stats.pendingVerifications)}
          icon={ClipboardCheck}
          hint={`${stats.pendingListings} listings · ${stats.pendingVerifications} ID checks`}
          attention={stats.pendingListings + stats.pendingVerifications > 0}
          href="/listings"
        />
        <StatCard label="Active rentals" value={formatCount(stats.activeRentals)} icon={Gauge} hint="Bikes out with renters now" href="/bookings" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Rental value by month" description="Rental charges kept after cancellations and refunds." />
          <div className="p-5">
            <MoneyBarChart
              data={chartData}
              xKey="month"
              series={[{ key: 'rentalValue', label: 'Rental value', color: 'var(--color-brand)' }]}
              label="Bar chart of rental value per month from June to December 2026. Exact figures are on the Payments page."
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Needs attention" action={<LinkButton href="/listings" variant="ghost" size="sm">View all</LinkButton>} />
          <ul className="divide-y divide-line">
            {pending.map((listing) => (
              <li key={listing.id}>
                <Link href={`/listings/${listing.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-raised/60">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{lookups.modelName(listing.modelId)}</p>
                    <p className="truncate text-xs text-ink-secondary">
                      {lookups.userName(listing.ownerId)} · {formatDateTime(listing.submittedAt)}
                    </p>
                  </div>
                  <StatusBadge status="pending" />
                </Link>
              </li>
            ))}
            {stats.openDisputes > 0 ? (
              <li>
                <Link href="/disputes" className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-raised/60">
                  <p className="text-sm font-semibold text-ink">{stats.openDisputes} disputes need a decision</p>
                  <StatusBadge status="open" />
                </Link>
              </li>
            ) : null}
            {!pending.length && !stats.openDisputes ? <li className="px-5 py-6 text-sm text-ink-secondary">All caught up.</li> : null}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Latest bookings" action={<LinkButton href="/bookings" variant="ghost" size="sm">All bookings</LinkButton>} />
        <DataTable<Booking>
          caption="Latest bookings"
          rows={recent}
          rowKey={(booking) => booking.id}
          rowHref={(booking) => `/bookings/${booking.id}`}
          columns={[
            { key: 'ref', header: 'Booking', cell: (b) => <Link href={`/bookings/${b.id}`} className="font-semibold whitespace-nowrap hover:underline">{b.reference}</Link> },
            { key: 'bike', header: 'Bike', cell: (b) => lookups.listingName(b.listingId) },
            { key: 'renter', header: 'Renter', cell: (b) => lookups.userName(b.renterId), hideOnMobile: true },
            { key: 'pickup', header: 'Pickup', cell: (b) => formatDate(b.pickupAt), hideOnMobile: true },
            { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} context="booking" /> },
            { key: 'total', header: 'Paid', align: 'right', cell: (b) => <span className="tabular-nums">{formatBDT(b.quote.totalPayable)}</span> },
          ]}
        />
      </Card>
    </>
  );
}
