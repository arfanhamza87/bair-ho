'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, DetailList } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { TextArea } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { formatBDT, formatDateTime, humanize } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import type { Dispute, DisputeStatus } from '@/lib/types';

export default function DisputesPage() {
  const { state, lookups } = useAdmin();
  const [tab, setTab] = useState<DisputeStatus>('open');
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<DisputeStatus, number> = { open: 0, investigating: 0, resolved: 0 };
    for (const dispute of state.disputes) result[dispute.status] += 1;
    return result;
  }, [state.disputes]);
  const rows = state.disputes.filter((d) => d.status === tab).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const selected = openId ? state.disputes.find((d) => d.id === openId) ?? null : null;

  return (
    <>
      <PageHeader title="Disputes" description="Problems raised by renters or owners after a trip: damage, late returns, deposits and payments." />
      <Card>
        <Tabs
          label="Dispute status"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'open', label: 'Open', count: counts.open },
            { value: 'investigating', label: 'Investigating', count: counts.investigating },
            { value: 'resolved', label: 'Resolved', count: counts.resolved },
          ]}
        />
        <DataTable<Dispute>
          caption={`${tab} disputes`}
          rows={rows}
          rowKey={(d) => d.id}
          emptyTitle={tab === 'resolved' ? 'Nothing resolved yet' : 'No disputes here'}
          columns={[
            {
              key: 'reason',
              header: 'Issue',
              cell: (d) => (
                <div className="max-w-sm">
                  <button type="button" onClick={() => setOpenId(d.id)} className="text-left font-semibold hover:underline">
                    {humanize(d.reason)}
                  </button>
                  <p className="line-clamp-1 text-xs text-ink-secondary">{d.description}</p>
                </div>
              ),
            },
            { key: 'by', header: 'Raised by', cell: (d) => (d.raisedBy === 'owner' ? 'Owner' : 'Renter'), hideOnMobile: true },
            {
              key: 'booking',
              header: 'Booking',
              cell: (d) => {
                const booking = lookups.bookings.get(d.bookingId);
                return booking ? <Link href={`/bookings/${booking.id}`} className="hover:underline">{booking.reference}</Link> : '—';
              },
              hideOnMobile: true,
            },
            { key: 'amount', header: 'Claimed', align: 'right', cell: (d) => (d.amountClaimed ? formatBDT(d.amountClaimed) : '—') },
            { key: 'status', header: 'Status', cell: (d) => <StatusBadge status={d.status} /> },
            { key: 'open', header: 'Action', align: 'right', cell: (d) => <Button size="sm" variant="secondary" onClick={() => setOpenId(d.id)}>Open</Button> },
          ]}
        />
      </Card>
      {selected ? <DisputeModal dispute={selected} onClose={() => setOpenId(null)} /> : null}
    </>
  );
}

function DisputeModal({ dispute, onClose }: { dispute: Dispute; onClose: () => void }) {
  const { dispatch, lookups } = useAdmin();
  const [resolution, setResolution] = useState(dispute.resolution ?? '');
  const [error, setError] = useState<string>();
  const booking = lookups.bookings.get(dispute.bookingId);

  const resolve = () => {
    if (resolution.trim().length < 10) {
      setError('Write what was decided (at least 10 characters). Both sides will see it.');
      return;
    }
    dispatch({ type: 'dispute/update', id: dispute.id, status: 'resolved', resolution: resolution.trim() });
    onClose();
  };

  return (
    <Modal
      open
      title={`${humanize(dispute.reason)} dispute`}
      description={`Raised by the ${dispute.raisedBy} on ${formatDateTime(dispute.createdAt)}`}
      onClose={onClose}
      onSubmit={dispute.status === 'resolved' ? undefined : resolve}
      footer={
        dispute.status === 'resolved' ? (
          <Button onClick={onClose}>Close</Button>
        ) : (
          <>
            {dispute.status === 'open' ? (
              <Button
                variant="secondary"
                onClick={() => {
                  dispatch({ type: 'dispute/update', id: dispute.id, status: 'investigating', resolution: null });
                  onClose();
                }}
              >
                Start investigating
              </Button>
            ) : null}
            <Button type="submit">Mark resolved</Button>
          </>
        )
      }
    >
      <p className="text-sm text-ink">{dispute.description}</p>
      <div className="-mx-5 border-y border-line">
        <DetailList
          items={[
            { label: 'Status', value: <StatusBadge status={dispute.status} /> },
            { label: 'Booking', value: booking?.reference ?? '—' },
            { label: 'Bike', value: booking ? lookups.listingName(booking.listingId) : '—' },
            { label: 'Renter', value: booking ? lookups.userName(booking.renterId) : '—' },
            { label: 'Owner', value: booking ? lookups.userName(booking.ownerId) : '—' },
            { label: 'Amount claimed', value: dispute.amountClaimed ? formatBDT(dispute.amountClaimed) : 'None' },
            { label: 'Deposit held', value: booking ? formatBDT(booking.quote.deposit) : '—' },
          ]}
        />
      </div>
      {dispute.status === 'resolved' ? (
        <div className="text-sm">
          <p className="font-semibold text-ink">Decision</p>
          <p className="mt-1 text-ink-secondary">{dispute.resolution}</p>
        </div>
      ) : (
        <TextArea
          label="Decision"
          value={resolution}
          onChange={(e) => {
            setResolution(e.target.value);
            setError(undefined);
          }}
          error={error}
          hint="Moving money (deposit deductions, refunds) arrives with the payments backend."
          placeholder="e.g. ৳1,500 taken from the deposit for the scratched panel; the rest is refunded."
        />
      )}
    </Modal>
  );
}
