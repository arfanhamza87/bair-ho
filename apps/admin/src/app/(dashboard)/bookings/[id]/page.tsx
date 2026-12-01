'use client';

import { responseDeadline } from '@bairho/shared';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import { StatusBadge } from '@/components/ui/Badge';
import { Card, CardHeader, DetailList, EmptyState } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { settleBooking } from '@/lib/finance';
import { formatBDT, formatDateTime, humanize, pluralize } from '@/lib/format';
import { useAdmin } from '@/lib/store';

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, lookups } = useAdmin();
  const booking = lookups.bookings.get(id);

  if (!booking) {
    return (
      <>
        <PageHeader title="Booking not found" back={{ href: '/bookings', label: 'Bookings' }} />
        <Card>
          <EmptyState title="This booking doesn't exist" description="Check the reference and try again." />
        </Card>
      </>
    );
  }

  const { quote } = booking;
  const settlement = settleBooking(booking);
  const renter = lookups.users.get(booking.renterId);
  const owner = lookups.users.get(booking.ownerId);
  const listing = lookups.listings.get(booking.listingId);
  const review = state.reviews.find((r) => r.bookingId === booking.id);
  const dispute = state.disputes.find((d) => d.bookingId === booking.id);
  const unit = booking.period === 'hour' ? 'hour' : booking.period === 'day' ? 'day' : 'month';
  const deadline = responseDeadline({ requestedAt: new Date(booking.createdAt), pickupAt: new Date(booking.pickupAt) });

  const timeline: { label: string; at: string; note?: string }[] = [
    { label: 'Requested and paid', at: booking.createdAt, note: `via ${booking.paymentMethod}` },
    ...(booking.status === 'pending' ? [{ label: 'Owner must answer by', at: deadline.toISOString() }] : []),
    ...(booking.status === 'expired' ? [{ label: 'Expired: owner did not answer', at: deadline.toISOString(), note: 'Full refund' }] : []),
    ...(booking.status === 'rejected' ? [{ label: 'Rejected by owner', at: booking.createdAt, note: 'Full refund' }] : []),
    ...(booking.cancelledAt ? [{ label: 'Cancelled by renter', at: booking.cancelledAt }] : []),
    { label: booking.delivery ? 'Delivery to renter' : 'Pickup', at: booking.pickupAt },
    { label: 'Return', at: booking.returnAt },
  ];

  return (
    <>
      <PageHeader
        title={booking.reference}
        description={`${lookups.listingName(booking.listingId)} · ${pluralize(quote.units, unit)}`}
        back={{ href: '/bookings', label: 'Bookings' }}
        actions={<StatusBadge status={booking.status} context="booking" />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader title="Timeline" />
            <ol className="flex flex-col gap-4 px-5 py-4">
              {timeline.map((step) => (
                <li key={step.label} className="flex gap-3">
                  <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand" aria-hidden />
                  <div className="text-sm">
                    <p className="font-semibold text-ink">{step.label}</p>
                    <p className="text-ink-secondary">
                      {formatDateTime(step.at)}
                      {step.note ? ` · ${step.note}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <CardHeader title="Payment" description="Charged up front. The deposit is returned after the bike is checked." />
            <DetailList
              items={[
                { label: `Rental (${pluralize(quote.units, unit)})`, value: formatBDT(quote.rentalCharge) },
                { label: `Helmets (2 × ${pluralize(quote.days, 'day')})`, value: formatBDT(quote.helmetCharge) },
                { label: 'Delivery', value: booking.delivery ? formatBDT(quote.deliveryCharge) : 'Pickup by renter' },
                { label: 'Service fee', value: formatBDT(quote.serviceFee) },
                { label: 'Security deposit (refundable)', value: formatBDT(quote.deposit) },
                { label: 'Total paid', value: <span className="text-base font-extrabold">{formatBDT(quote.totalPayable)}</span> },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Money split" description="Calculated with BairHo’s commission and cancellation rules." />
            <DetailList
              items={[
                { label: 'Rental value kept', value: formatBDT(settlement.rentalValue) },
                { label: 'BairHo commission (30%)', value: formatBDT(settlement.commission) },
                { label: 'Owner earning', value: formatBDT(settlement.ownerEarning) },
                { label: 'Refunded to renter (excl. deposit)', value: formatBDT(settlement.refund) },
              ]}
            />
            {!settlement.settledAt ? <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">Nothing is settled until the trip happens or the booking ends.</p> : null}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="People" />
            <DetailList
              items={[
                { label: 'Renter', value: renter ? <Link className="hover:underline" href={`/users/${renter.id}`}>{renter.name}</Link> : '—' },
                { label: 'Renter phone', value: renter?.phone ?? '—' },
                { label: 'Owner', value: owner ? <Link className="hover:underline" href={`/users/${owner.id}`}>{owner.name}</Link> : '—' },
              ]}
            />
          </Card>
          <Card>
            <CardHeader title="Bike and extras" />
            <DetailList
              items={[
                { label: 'Bike', value: listing ? <Link className="hover:underline" href={`/listings/${listing.id}`}>{lookups.modelName(listing.modelId)}</Link> : '—' },
                { label: 'Area', value: listing ? `${listing.area}, ${listing.city}` : '—' },
                { label: 'Plate', value: listing?.registrationNumber ?? '—' },
                { label: 'Helmets', value: booking.helmetIds.map((hid) => lookups.helmets.get(hid)?.name ?? hid).join(' + ') },
                { label: 'Handover', value: booking.delivery ? 'Delivered by BairHo staff' : 'Pickup' },
              ]}
            />
          </Card>
          {review ? (
            <Card>
              <CardHeader title={`Review · ${review.rating}/5`} action={<StatusBadge status={review.status} />} />
              <p className="px-5 py-4 text-sm text-ink-secondary">“{review.comment}”</p>
            </Card>
          ) : null}
          {dispute ? (
            <Card>
              <CardHeader title={`Dispute: ${humanize(dispute.reason)}`} action={<StatusBadge status={dispute.status} />} />
              <p className="px-5 pt-4 text-sm text-ink-secondary">{dispute.description}</p>
              <p className="px-5 py-4 text-sm">
                <Link href="/disputes" className="font-semibold text-brand-text hover:underline">Open disputes</Link>
              </p>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
