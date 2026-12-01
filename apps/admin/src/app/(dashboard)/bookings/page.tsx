'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { FilterSelect, SearchInput, Toolbar } from '@/components/ui/Fields';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { formatBDT, formatCount, formatDateTime, formatMonth, monthKey } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { matchesQuery, paginate } from '@/lib/table';
import type { Booking } from '@/lib/types';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Any status' },
  { value: 'pending', label: 'Awaiting owner' },
  { value: 'accepted', label: 'Confirmed' },
  { value: 'active', label: 'On rental' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected by owner' },
  { value: 'expired', label: 'Expired (no answer)' },
];

export default function BookingsPage() {
  const { state, lookups } = useAdmin();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [period, setPeriod] = useState('all');
  const [month, setMonth] = useState('all');
  const [page, setPage] = useState(1);

  const months = useMemo(() => [...new Set(state.bookings.map((b) => monthKey(b.pickupAt)))].sort().reverse(), [state.bookings]);

  const filtered = useMemo(
    () =>
      state.bookings
        .filter((b) => status === 'all' || b.status === status)
        .filter((b) => period === 'all' || b.period === period)
        .filter((b) => month === 'all' || monthKey(b.pickupAt) === month)
        .filter((b) => matchesQuery(query, [b.reference, lookups.listingName(b.listingId), lookups.userName(b.renterId), lookups.userName(b.ownerId)])),
    [state.bookings, status, period, month, query, lookups],
  );
  const current = paginate(filtered, page);
  const filtering = query !== '' || status !== 'all' || period !== 'all' || month !== 'all';
  const set = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="Bookings" description={`Every rental request and trip. ${formatCount(filtered.length)} shown.`} />
      <Card>
        <Toolbar>
          <SearchInput label="Search bookings" value={query} onChange={set(setQuery)} placeholder="Reference, bike, renter or owner" />
          <FilterSelect label="Status" value={status} onChange={set(setStatus)} options={STATUS_OPTIONS} />
          <FilterSelect
            label="Rental type"
            value={period}
            onChange={set(setPeriod)}
            options={[
              { value: 'all', label: 'Any rental type' },
              { value: 'hour', label: 'Hourly' },
              { value: 'day', label: 'Daily' },
              { value: 'month', label: 'Monthly' },
            ]}
          />
          <FilterSelect
            label="Pickup month"
            value={month}
            onChange={set(setMonth)}
            options={[
              { value: 'all', label: 'Any pickup month' },
              ...months.map((key) => ({ value: key, label: formatMonth(key) })),
            ]}
          />
          {filtering ? (
            <Button
              variant="ghost"
              size="sm"
              icon={X}
              onClick={() => {
                setQuery('');
                setStatus('all');
                setPeriod('all');
                setMonth('all');
                setPage(1);
              }}
            >
              Clear
            </Button>
          ) : null}
        </Toolbar>
        <DataTable<Booking>
          caption="Bookings"
          rows={current.rows}
          rowKey={(b) => b.id}
          rowHref={(b) => `/bookings/${b.id}`}
          emptyTitle="No matching bookings"
          emptyDescription="Try a different search or clear the filters."
          columns={[
            {
              key: 'ref',
              header: 'Booking',
              cell: (b) => (
                <div>
                  <Link href={`/bookings/${b.id}`} className="font-semibold whitespace-nowrap hover:underline">{b.reference}</Link>
                  <p className="text-xs text-ink-secondary">{b.period === 'hour' ? 'Hourly' : b.period === 'day' ? 'Daily' : 'Monthly'}</p>
                </div>
              ),
            },
            { key: 'bike', header: 'Bike', cell: (b) => lookups.listingName(b.listingId) },
            { key: 'renter', header: 'Renter', cell: (b) => lookups.userName(b.renterId), hideOnMobile: true },
            { key: 'pickup', header: 'Pickup', cell: (b) => formatDateTime(b.pickupAt), hideOnMobile: true },
            { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} context="booking" /> },
            { key: 'total', header: 'Paid', align: 'right', cell: (b) => <span className="tabular-nums">{formatBDT(b.quote.totalPayable)}</span> },
          ]}
        />
        <Pagination page={current} onChange={setPage} noun="bookings" />
      </Card>
    </>
  );
}
