'use client';

import { Ban, CircleCheck, CircleX, Mail, MapPin, Phone, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, DetailList, EmptyState } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { UserAvatar } from '@/features/users/UserAvatar';
import { settleBooking } from '@/lib/finance';
import { formatBDT, formatDate } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import type { Booking, Listing } from '@/lib/types';

type Pending = 'suspend' | 'reactivate' | 'approveId' | 'rejectId' | null;

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch, lookups } = useAdmin();
  const [confirm, setConfirm] = useState<Pending>(null);
  const user = lookups.users.get(id);

  if (!user) {
    return (
      <>
        <PageHeader title="User not found" back={{ href: '/users', label: 'Users' }} />
        <Card>
          <EmptyState title="This user doesn't exist" description="They may have been removed, or the link is wrong." />
        </Card>
      </>
    );
  }

  const isOwner = user.role === 'owner';
  const bookings = state.bookings.filter((booking) => (isOwner ? booking.ownerId : booking.renterId) === user.id);
  const listings = state.listings.filter((listing) => listing.ownerId === user.id);
  const money = bookings.reduce(
    (sum, booking) => {
      const s = settleBooking(booking);
      // Charges paid minus anything refunded (deposits are held and returned, so not counted).
      return { spent: sum.spent + booking.quote.nonRefundableTotal - s.refund, earned: sum.earned + s.ownerEarning };
    },
    { spent: 0, earned: 0 },
  );
  const backLink = isOwner ? { href: '/owners', label: 'Bike Owners' } : { href: '/renters', label: 'Renters' };

  const confirmCopy: Record<Exclude<Pending, null>, { title: string; message: string; label: string; tone: 'danger' | 'primary'; run: () => void }> = {
    suspend: {
      title: `Suspend ${user.name}?`,
      message: 'They will not be able to book or list bikes until reactivated. In this preview the change resets on refresh.',
      label: 'Suspend account',
      tone: 'danger',
      run: () => dispatch({ type: 'user/setStatus', id: user.id, status: 'suspended' }),
    },
    reactivate: {
      title: `Reactivate ${user.name}?`,
      message: 'They will be able to use BairHo again.',
      label: 'Reactivate',
      tone: 'primary',
      run: () => dispatch({ type: 'user/setStatus', id: user.id, status: 'active' }),
    },
    approveId: {
      title: 'Approve identity?',
      message: 'Confirm the NID/passport photo and selfie match this person.',
      label: 'Approve ID',
      tone: 'primary',
      run: () => dispatch({ type: 'user/setVerification', id: user.id, verification: 'verified' }),
    },
    rejectId: {
      title: 'Reject identity?',
      message: 'The user will be asked to submit their documents again.',
      label: 'Reject ID',
      tone: 'danger',
      run: () => dispatch({ type: 'user/setVerification', id: user.id, verification: 'rejected' }),
    },
  };
  const active = confirm ? confirmCopy[confirm] : null;

  return (
    <>
      <PageHeader
        title={user.name}
        back={backLink}
        actions={
          user.accountStatus === 'active' ? (
            <Button variant="secondary" icon={Ban} onClick={() => setConfirm('suspend')}>
              Suspend
            </Button>
          ) : (
            <Button variant="secondary" icon={RotateCcw} onClick={() => setConfirm('reactivate')}>
              Reactivate
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex items-center gap-4 p-5">
              <UserAvatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-ink">{user.name}</p>
                <p className="text-sm text-ink-secondary">
                  {isOwner ? (user.ownerType === 'shop' ? 'Bike owner · Rental shop' : 'Bike owner · Individual') : 'Renter'}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <StatusBadge status={user.accountStatus} />
                  <StatusBadge status={user.verification} context="verification" />
                </div>
              </div>
            </div>
            <ul className="flex flex-col gap-2 border-t border-line px-5 py-4 text-sm text-ink-secondary">
              <li className="flex items-center gap-2"><Phone size={16} aria-hidden /> {user.phone}</li>
              <li className="flex items-center gap-2"><Mail size={16} aria-hidden /> {user.email ?? 'No email added'}</li>
              <li className="flex items-center gap-2"><MapPin size={16} aria-hidden /> {user.city}</li>
            </ul>
          </Card>

          <Card>
            <CardHeader title="Identity verification" description="NID or passport plus a selfie." />
            <DetailList
              items={[
                { label: 'Status', value: <StatusBadge status={user.verification} context="verification" /> },
                { label: 'Joined', value: formatDate(user.joinedAt) },
                { label: 'Last active', value: formatDate(user.lastActiveAt) },
              ]}
            />
            {user.verification === 'pending' ? (
              <div className="flex gap-2 border-t border-line px-5 py-4">
                <Button icon={CircleCheck} onClick={() => setConfirm('approveId')}>Approve ID</Button>
                <Button variant="secondary" icon={CircleX} onClick={() => setConfirm('rejectId')}>Reject</Button>
              </div>
            ) : null}
            <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">Document photos appear here once secure uploads are built.</p>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MiniStat label="Bookings" value={String(bookings.length)} />
            {isOwner ? (
              <>
                <MiniStat label="Bikes listed" value={String(listings.filter((l) => l.status === 'approved').length)} />
                <MiniStat label="Owner earnings" value={formatBDT(money.earned)} />
              </>
            ) : (
              <>
                <MiniStat label="Completed" value={String(bookings.filter((b) => b.status === 'completed').length)} />
                <MiniStat label="Total spent" value={formatBDT(money.spent)} />
              </>
            )}
          </div>

          {isOwner ? (
            <Card>
              <CardHeader title="Listings" />
              <DataTable<Listing>
                caption="Listings"
                rows={listings}
                rowKey={(listing) => listing.id}
                rowHref={(listing) => `/listings/${listing.id}`}
                emptyTitle="No listings yet"
                columns={[
                  { key: 'bike', header: 'Bike', cell: (l) => <Link href={`/listings/${l.id}`} className="font-semibold hover:underline">{lookups.modelName(l.modelId)}</Link> },
                  { key: 'area', header: 'Area', cell: (l) => `${l.area}, ${l.city}`, hideOnMobile: true },
                  { key: 'price', header: 'Per day', align: 'right', cell: (l) => formatBDT(l.pricing.day) },
                  { key: 'status', header: 'Status', cell: (l) => <StatusBadge status={l.status} /> },
                ]}
              />
            </Card>
          ) : null}

          <Card>
            <CardHeader title={isOwner ? 'Bookings of their bikes' : 'Bookings'} />
            <DataTable<Booking>
              caption="Bookings"
              rows={bookings.slice(0, 8)}
              rowKey={(booking) => booking.id}
              rowHref={(booking) => `/bookings/${booking.id}`}
              emptyTitle="No bookings yet"
              columns={[
                { key: 'ref', header: 'Booking', cell: (b) => <Link href={`/bookings/${b.id}`} className="font-semibold whitespace-nowrap hover:underline">{b.reference}</Link> },
                { key: 'bike', header: 'Bike', cell: (b) => lookups.listingName(b.listingId) },
                { key: 'pickup', header: 'Pickup', cell: (b) => formatDate(b.pickupAt), hideOnMobile: true },
                { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} context="booking" /> },
              ]}
            />
            {bookings.length > 8 ? <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">Showing the latest 8 of {bookings.length}.</p> : null}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={active !== null}
        title={active?.title ?? ''}
        message={active?.message ?? ''}
        confirmLabel={active?.label ?? ''}
        tone={active?.tone}
        onConfirm={() => active?.run()}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-card p-4">
      <p className="text-xs font-medium text-ink-secondary">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-ink tabular-nums">{value}</p>
    </div>
  );
}
