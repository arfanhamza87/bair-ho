'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { FilterSelect, SearchInput, Toolbar } from '@/components/ui/Fields';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { formatCount, formatDate } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { matchesQuery, paginate } from '@/lib/table';
import type { AdminUser, UserRole } from '@/lib/types';

import { UserAvatar } from './UserAvatar';

const COPY: Record<'all' | UserRole, { title: string; description: string; noun: string }> = {
  all: { title: 'Users', description: 'Everyone with a BairHo account.', noun: 'users' },
  owner: { title: 'Bike Owners', description: 'People and shops who list motorcycles.', noun: 'owners' },
  renter: { title: 'Renters', description: 'People who rent motorcycles.', noun: 'renters' },
};

export function UsersView({ role }: { role: 'all' | UserRole }) {
  const { state } = useAdmin();
  const [query, setQuery] = useState('');
  const [verification, setVerification] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    // Renter and owner ids never overlap, so one map holds both kinds of count.
    for (const booking of state.bookings) {
      for (const id of [booking.renterId, booking.ownerId]) map.set(id, (map.get(id) ?? 0) + 1);
    }
    return map;
  }, [state.bookings]);

  const listingsByOwner = useMemo(() => {
    const map = new Map<string, number>();
    for (const listing of state.listings) if (listing.status === 'approved') map.set(listing.ownerId, (map.get(listing.ownerId) ?? 0) + 1);
    return map;
  }, [state.listings]);

  const filtered = useMemo(
    () =>
      state.users
        .filter((user) => role === 'all' || user.role === role)
        .filter((user) => verification === 'all' || user.verification === verification)
        .filter((user) => status === 'all' || user.accountStatus === status)
        .filter((user) => matchesQuery(query, [user.name, user.phone, user.email, user.city, user.id]))
        .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)),
    [state.users, role, verification, status, query],
  );
  const current = paginate(filtered, page);
  const copy = COPY[role];
  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title={copy.title} description={`${copy.description} ${formatCount(filtered.length)} shown.`} />
      <Card>
        <Toolbar>
          <SearchInput label={`Search ${copy.noun}`} value={query} onChange={resetPage(setQuery)} placeholder="Name, phone, email or city" />
          <FilterSelect
            label="Verification"
            value={verification}
            onChange={resetPage(setVerification)}
            options={[
              { value: 'all', label: 'Any verification' },
              { value: 'verified', label: 'Verified' },
              { value: 'pending', label: 'ID in review' },
              { value: 'unverified', label: 'Not submitted' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          <FilterSelect
            label="Account status"
            value={status}
            onChange={resetPage(setStatus)}
            options={[
              { value: 'all', label: 'Any status' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </Toolbar>
        <DataTable<AdminUser>
          caption={copy.title}
          rows={current.rows}
          rowKey={(user) => user.id}
          rowHref={(user) => `/users/${user.id}`}
          emptyTitle="No matching users"
          emptyDescription="Try a different search or clear the filters."
          columns={[
            {
              key: 'name',
              header: 'Name',
              cell: (user) => (
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} />
                  <div className="min-w-0">
                    <Link href={`/users/${user.id}`} className="block truncate font-semibold hover:underline">
                      {user.name}
                    </Link>
                    <p className="truncate text-xs text-ink-secondary">{user.phone}</p>
                  </div>
                </div>
              ),
            },
            ...(role === 'all'
              ? [{ key: 'role', header: 'Role', cell: (user: AdminUser) => (user.role === 'owner' ? 'Owner' : 'Renter') }]
              : role === 'owner'
                ? [{ key: 'type', header: 'Type', cell: (user: AdminUser) => (user.ownerType === 'shop' ? 'Rental shop' : 'Individual') }]
                : []),
            { key: 'city', header: 'City', cell: (user) => user.city, hideOnMobile: true },
            { key: 'verification', header: 'ID check', cell: (user) => <StatusBadge status={user.verification} context="verification" /> },
            { key: 'status', header: 'Account', cell: (user) => <StatusBadge status={user.accountStatus} />, hideOnMobile: true },
            ...(role === 'owner'
              ? [{ key: 'bikes', header: 'Bikes', align: 'right' as const, cell: (user: AdminUser) => <span className="tabular-nums">{listingsByOwner.get(user.id) ?? 0}</span> }]
              : []),
            { key: 'bookings', header: 'Bookings', align: 'right', cell: (user) => <span className="tabular-nums">{counts.get(user.id) ?? 0}</span>, hideOnMobile: true },
            { key: 'joined', header: 'Joined', cell: (user) => formatDate(user.joinedAt), hideOnMobile: true },
          ]}
        />
        <Pagination page={current} onChange={setPage} noun={copy.noun} />
      </Card>
    </>
  );
}
