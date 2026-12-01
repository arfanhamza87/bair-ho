'use client';

import { COMMISSION_RATE, OWNER_RULES } from '@bairho/shared';
import { Banknote, CircleDollarSign, Percent, Send, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { MoneyBarChart } from '@/components/charts/MoneyBarChart';
import { StatusBadge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { FilterSelect, Toolbar } from '@/components/ui/Fields';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { StatCard } from '@/components/ui/StatCard';
import { DEMO_NOW } from '@/lib/demo-clock';
import { monthlyFinance, ownerPayouts, type MonthlyFinance, type OwnerPayout } from '@/lib/finance';
import { formatBDT, formatDate, formatMonth, formatPercent, monthKey } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { paginate } from '@/lib/table';

const FIRST_MONTH = '2026-06';

/** Month key `count - 1` months before `key`. */
function monthsBack(key: string, count: number): string {
  const [year, month] = key.split('-').map(Number) as [number, number];
  const date = new Date(Date.UTC(year, month - count, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export default function PaymentsPage() {
  const { state, lookups } = useAdmin();
  const [range, setRange] = useState<'all' | '3' | '1'>('all');
  const [payoutStatus, setPayoutStatus] = useState('all');
  const [page, setPage] = useState(1);

  const thisMonth = monthKey(DEMO_NOW);
  const fromMonth = range === 'all' ? FIRST_MONTH : monthsBack(thisMonth, Number(range));
  const months = useMemo(() => monthlyFinance(state.bookings, fromMonth, thisMonth), [state.bookings, fromMonth, thisMonth]);
  const totals = months.reduce(
    (sum, row) => ({
      rentalValue: sum.rentalValue + row.rentalValue,
      commission: sum.commission + row.commission,
      ownerEarning: sum.ownerEarning + row.ownerEarning,
      refunds: sum.refunds + row.refunds,
    }),
    { rentalValue: 0, commission: 0, ownerEarning: 0, refunds: 0 },
  );

  const payouts = useMemo(() => ownerPayouts(state.bookings, DEMO_NOW), [state.bookings]);
  const inRange = payouts.filter((p) => monthKey(p.payoutDate) >= fromMonth || p.status === 'in_progress');
  const paid = inRange.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const due = payouts.filter((p) => p.status === 'in_progress').reduce((sum, p) => sum + p.amount, 0);
  const payoutRows = inRange.filter((p) => payoutStatus === 'all' || p.status === payoutStatus);
  const payoutPage = paginate(payoutRows, page);

  const chartData = months.map((row) => ({ month: formatMonth(row.month).split(' ')[0] ?? row.month, ownerEarning: row.ownerEarning, commission: row.commission, refunds: row.refunds }));

  return (
    <>
      <PageHeader
        title="Payments"
        description={`Commission is ${formatPercent(COMMISSION_RATE)} of the rental, taken from the owner. Owners are paid weekly to ${OWNER_RULES.payoutMethod} every Monday.`}
      />

      <Card className="mb-6">
        <Toolbar>
          <FilterSelect
            label="Time range"
            value={range}
            onChange={(v) => {
              setRange(v as typeof range);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'Since launch (Jun 2026)' },
              { value: '3', label: 'Last 3 months' },
              { value: '1', label: 'This month' },
            ]}
          />
          <p className="text-xs text-ink-muted sm:ml-auto">Deposits are held and returned, so they are not counted here.</p>
        </Toolbar>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <StatCard label="Rental value" value={formatBDT(totals.rentalValue)} icon={CircleDollarSign} hint="Rental kept after refunds" />
        <StatCard label="Platform commission" value={formatBDT(totals.commission)} icon={Percent} hint={`${formatPercent(COMMISSION_RATE)} of rental value`} />
        <StatCard label="Owner earnings" value={formatBDT(totals.ownerEarning)} icon={Banknote} hint="What owners are owed" />
        <StatCard label="Refunds" value={formatBDT(totals.refunds)} icon={Undo2} hint="Charges returned to renters" />
        <StatCard label="Payouts sent" value={formatBDT(paid)} icon={Send} hint={`${formatBDT(due)} due next Monday`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Rental value split" description="Each bar is the month’s rental value: what owners earn plus BairHo’s commission." />
          <div className="p-5">
            <MoneyBarChart
              data={chartData}
              xKey="month"
              stacked
              series={[
                { key: 'ownerEarning', label: 'Owner earnings', color: 'var(--color-series-1)' },
                { key: 'commission', label: 'Platform commission', color: 'var(--color-series-2)' },
              ]}
              label="Stacked bar chart of owner earnings and platform commission per month. The monthly breakdown table below has the exact figures."
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Refunds by month" description="Cancellations, rejections and expired requests." />
          <div className="p-5">
            <MoneyBarChart
              data={chartData}
              xKey="month"
              series={[{ key: 'refunds', label: 'Refunds', color: 'var(--color-ink-muted)' }]}
              label="Bar chart of refunds per month. Exact figures are in the monthly breakdown table."
            />
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Monthly breakdown" />
        <DataTable<MonthlyFinance>
          caption="Monthly breakdown"
          rows={[...months].reverse()}
          rowKey={(row) => row.month}
          columns={[
            { key: 'month', header: 'Month', cell: (row) => <span className="font-semibold">{formatMonth(row.month)}{row.month === thisMonth ? ' (so far)' : ''}</span> },
            { key: 'rental', header: 'Rental value', align: 'right', cell: (row) => <span className="tabular-nums">{formatBDT(row.rentalValue)}</span> },
            { key: 'commission', header: 'Commission', align: 'right', cell: (row) => <span className="tabular-nums">{formatBDT(row.commission)}</span> },
            { key: 'owner', header: 'Owner earnings', align: 'right', cell: (row) => <span className="tabular-nums">{formatBDT(row.ownerEarning)}</span>, hideOnMobile: true },
            { key: 'refunds', header: 'Refunds', align: 'right', cell: (row) => <span className="tabular-nums">{formatBDT(row.refunds)}</span>, hideOnMobile: true },
            { key: 'revenue', header: 'BairHo revenue', align: 'right', cell: (row) => <span className="font-semibold tabular-nums">{formatBDT(row.platformRevenue)}</span> },
          ]}
        />
        <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">BairHo revenue = commission + helmet, delivery and service fees kept.</p>
      </Card>

      <Card className="mt-6">
        <CardHeader title="Owner payouts" description={`Weekly ${OWNER_RULES.payoutMethod} transfers for the previous Monday to Sunday.`} />
        <Toolbar>
          <FilterSelect
            label="Payout status"
            value={payoutStatus}
            onChange={(v) => {
              setPayoutStatus(v);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All payouts' },
              { value: 'in_progress', label: 'This week (not sent yet)' },
              { value: 'paid', label: 'Paid' },
            ]}
          />
        </Toolbar>
        <DataTable<OwnerPayout>
          caption="Owner payouts"
          rows={payoutPage.rows}
          rowKey={(p) => `${p.ownerId}-${p.weekStart.toISOString()}`}
          emptyTitle="No payouts in this range"
          columns={[
            { key: 'owner', header: 'Owner', cell: (p) => <Link href={`/users/${p.ownerId}`} className="font-semibold hover:underline">{lookups.userName(p.ownerId)}</Link> },
            { key: 'week', header: 'Week', cell: (p) => `${formatDate(p.weekStart)} – ${formatDate(p.weekEnd)}`, hideOnMobile: true },
            { key: 'rentals', header: 'Rentals', align: 'right', cell: (p) => <span className="tabular-nums">{p.rentals}</span>, hideOnMobile: true },
            { key: 'date', header: 'Payout date', cell: (p) => formatDate(p.payoutDate) },
            { key: 'status', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
            { key: 'amount', header: 'Amount', align: 'right', cell: (p) => <span className="font-semibold tabular-nums">{formatBDT(p.amount)}</span> },
          ]}
        />
        <Pagination page={payoutPage} onChange={setPage} noun="payouts" />
      </Card>
    </>
  );
}
