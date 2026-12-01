'use client';

import { Eye, EyeOff, Star } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { FilterSelect, SearchInput, Toolbar } from '@/components/ui/Fields';
import { ConfirmDialog } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { formatDate } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { matchesQuery, paginate } from '@/lib/table';
import type { Review } from '@/lib/types';

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={14} aria-hidden className={n <= rating ? 'fill-warning text-warning' : 'text-line-strong'} />
      ))}
    </span>
  );
}

export default function ReviewsPage() {
  const { state, dispatch, lookups } = useAdmin();
  const [query, setQuery] = useState('');
  const [rating, setRating] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [hiding, setHiding] = useState<Review | null>(null);

  const rows = useMemo(
    () =>
      state.reviews
        .filter((r) => rating === 'all' || (rating === 'low' ? r.rating <= 2 : r.rating === Number(rating)))
        .filter((r) => status === 'all' || r.status === status)
        .filter((r) => {
          const booking = lookups.bookings.get(r.bookingId);
          return matchesQuery(query, [r.comment, booking && lookups.listingName(booking.listingId), booking && lookups.userName(booking.renterId)]);
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.reviews, rating, status, query, lookups],
  );
  const current = paginate(rows, page);
  const average = state.reviews.length ? state.reviews.reduce((sum, r) => sum + r.rating, 0) / state.reviews.length : 0;
  const reset = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="Reviews" description={`Renters rate bikes after each trip. Average ${average.toFixed(1)} from ${state.reviews.length} reviews. Hide reviews that break the rules (spam, abuse, contact details).`} />
      <Card>
        <Toolbar>
          <SearchInput label="Search reviews" value={query} onChange={reset(setQuery)} placeholder="Text, bike or renter" />
          <FilterSelect
            label="Rating"
            value={rating}
            onChange={reset(setRating)}
            options={[
              { value: 'all', label: 'Any rating' },
              { value: 'low', label: '1–2 stars (check these)' },
              { value: '3', label: '3 stars' },
              { value: '4', label: '4 stars' },
              { value: '5', label: '5 stars' },
            ]}
          />
          <FilterSelect label="Status" value={status} onChange={reset(setStatus)} options={[{ value: 'all', label: 'Any status' }, { value: 'published', label: 'Published' }, { value: 'hidden', label: 'Hidden' }]} />
        </Toolbar>
        <DataTable<Review>
          caption="Reviews"
          rows={current.rows}
          rowKey={(r) => r.id}
          emptyTitle="No matching reviews"
          columns={[
            {
              key: 'review',
              header: 'Review',
              cell: (r) => (
                <div className="max-w-md">
                  <Stars rating={r.rating} />
                  <p className="mt-1 text-sm text-ink">{r.comment}</p>
                </div>
              ),
            },
            {
              key: 'bike',
              header: 'Bike / renter',
              cell: (r) => {
                const booking = lookups.bookings.get(r.bookingId);
                if (!booking) return '—';
                return (
                  <div>
                    <Link href={`/bookings/${booking.id}`} className="font-semibold hover:underline">{lookups.listingName(booking.listingId)}</Link>
                    <p className="text-xs text-ink-secondary">{lookups.userName(booking.renterId)}</p>
                  </div>
                );
              },
              hideOnMobile: true,
            },
            { key: 'date', header: 'Date', cell: (r) => formatDate(r.createdAt), hideOnMobile: true },
            { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              header: 'Action',
              align: 'right',
              cell: (r) =>
                r.status === 'published' ? (
                  <Button size="sm" variant="secondary" icon={EyeOff} onClick={() => setHiding(r)}>Hide</Button>
                ) : (
                  <Button size="sm" variant="secondary" icon={Eye} onClick={() => dispatch({ type: 'review/setStatus', id: r.id, status: 'published' })}>Show</Button>
                ),
            },
          ]}
        />
        <Pagination page={current} onChange={setPage} noun="reviews" />
      </Card>
      <ConfirmDialog
        open={hiding !== null}
        title="Hide this review?"
        message="It will no longer appear on the bike’s page. You can show it again later."
        confirmLabel="Hide review"
        onConfirm={() => hiding && dispatch({ type: 'review/setStatus', id: hiding.id, status: 'hidden' })}
        onClose={() => setHiding(null)}
      />
    </>
  );
}
