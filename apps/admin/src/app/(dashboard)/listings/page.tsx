'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { FilterSelect, SearchInput, Toolbar } from '@/components/ui/Fields';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { ListingDecision } from '@/features/listings/ListingDecision';
import { formatBDT, formatDate, formatDateTime } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { matchesQuery, paginate } from '@/lib/table';
import type { Listing, ListingStatus } from '@/lib/types';

export default function ListingsPage() {
  const { state, lookups } = useAdmin();
  const [tab, setTab] = useState<ListingStatus>('pending');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const result: Record<ListingStatus, number> = { pending: 0, approved: 0, rejected: 0 };
    for (const listing of state.listings) result[listing.status] += 1;
    return result;
  }, [state.listings]);

  const filtered = useMemo(() => {
    const rows = state.listings
      .filter((listing) => listing.status === tab)
      .filter((listing) => category === 'all' || lookups.models.get(listing.modelId)?.categoryId === category)
      .filter((listing) =>
        matchesQuery(query, [lookups.modelName(listing.modelId), lookups.userName(listing.ownerId), listing.area, listing.city, listing.registrationNumber]),
      );
    // Pending is a queue: oldest first. Others: most recently reviewed first.
    return tab === 'pending'
      ? rows.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
      : rows.sort((a, b) => (b.reviewedAt ?? '').localeCompare(a.reviewedAt ?? ''));
  }, [state.listings, tab, category, query, lookups]);
  const current = paginate(filtered, page);

  const columns: Column<Listing>[] = [
    {
      key: 'bike',
      header: 'Bike',
      cell: (l) => (
        <div className="min-w-0">
          <Link href={`/listings/${l.id}`} className="block truncate font-semibold hover:underline">
            {lookups.modelName(l.modelId)} <span className="font-normal text-ink-secondary">· {l.year}</span>
          </Link>
          <p className="truncate text-xs text-ink-secondary">{l.registrationNumber}</p>
        </div>
      ),
    },
    { key: 'owner', header: 'Owner', cell: (l) => lookups.userName(l.ownerId) },
    { key: 'area', header: 'Area', cell: (l) => `${l.area}, ${l.city}`, hideOnMobile: true },
    { key: 'price', header: 'Per day', align: 'right', cell: (l) => <span className="tabular-nums">{formatBDT(l.pricing.day)}</span>, hideOnMobile: true },
    tab === 'pending'
      ? { key: 'submitted', header: 'Submitted', cell: (l) => formatDateTime(l.submittedAt), hideOnMobile: true }
      : { key: 'reviewed', header: 'Reviewed', cell: (l) => (l.reviewedAt ? formatDate(l.reviewedAt) : '—'), hideOnMobile: true },
    tab === 'pending'
      ? {
          key: 'actions',
          header: 'Decision',
          align: 'right',
          cell: (l) => (
            <div className="flex justify-end gap-2">
              <ListingDecision listing={l} ownerVerified={lookups.users.get(l.ownerId)?.verification === 'verified'} size="sm" />
            </div>
          ),
        }
      : tab === 'rejected'
        ? { key: 'reason', header: 'Reason', cell: (l) => <p className="line-clamp-2 max-w-xs text-xs text-ink-secondary">{l.rejectionReason}</p> }
        : { key: 'status', header: 'Status', cell: (l) => <StatusBadge status={l.status} /> },
  ];

  return (
    <>
      <PageHeader title="Motorcycle Listings" description="Check new bikes before they go live, and look back at past decisions." />
      <Card>
        <Tabs
          label="Listing status"
          value={tab}
          onChange={(value) => {
            setTab(value);
            setPage(1);
          }}
          items={[
            { value: 'pending', label: 'Pending', count: counts.pending },
            { value: 'approved', label: 'Approved', count: counts.approved },
            { value: 'rejected', label: 'Rejected', count: counts.rejected },
          ]}
        />
        <Toolbar>
          <SearchInput label="Search listings" value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Model, owner, area or plate" />
          <FilterSelect
            label="Category"
            value={category}
            onChange={(v) => { setCategory(v); setPage(1); }}
            options={[{ value: 'all', label: 'All categories' }, ...state.categories.map((c) => ({ value: c.id, label: c.label }))]}
          />
        </Toolbar>
        <DataTable<Listing>
          caption={`${tab} listings`}
          rows={current.rows}
          rowKey={(l) => l.id}
          rowHref={(l) => `/listings/${l.id}`}
          columns={columns}
          emptyTitle={tab === 'pending' ? 'No listings waiting' : 'No listings here'}
          emptyDescription={tab === 'pending' ? 'New bikes from owners appear here for review.' : 'Try a different search or category.'}
        />
        <Pagination page={current} onChange={setPage} noun="listings" />
      </Card>
    </>
  );
}
