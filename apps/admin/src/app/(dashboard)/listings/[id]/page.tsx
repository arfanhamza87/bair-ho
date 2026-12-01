'use client';

import { BIKE_PHOTO_SLOTS, COMMISSION_RATE, ownerPayout, PAPER_SLOTS, REQUIRED_PAPERS, type PaperSlot } from '@bairho/shared';
import { Camera, CircleAlert, FileCheck, FileText } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Card, CardHeader, DetailList, EmptyState } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { ListingDecision } from '@/features/listings/ListingDecision';
import { formatBDT, formatCount, formatDateTime, formatPercent, humanize } from '@/lib/format';
import { useAdmin } from '@/lib/store';

const PAPER_LABELS: Record<PaperSlot, string> = {
  registrationFront: 'Registration (front)',
  registrationBack: 'Registration (back)',
  taxToken: 'Tax token',
  insurance: 'Insurance',
};

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, lookups } = useAdmin();
  const listing = lookups.listings.get(id);

  if (!listing) {
    return (
      <>
        <PageHeader title="Listing not found" back={{ href: '/listings', label: 'Listings' }} />
        <Card>
          <EmptyState title="This listing doesn't exist" description="It may have been removed, or the link is wrong." />
        </Card>
      </>
    );
  }

  const owner = lookups.users.get(listing.ownerId);
  const model = lookups.models.get(listing.modelId);
  const name = lookups.modelName(listing.modelId);
  const extraPhotos = Math.max(0, listing.photoCount - BIKE_PHOTO_SLOTS.length);
  const bookings = state.bookings.filter((booking) => booking.listingId === listing.id);

  return (
    <>
      <PageHeader
        title={`${name} · ${listing.year}`}
        description={`${listing.area}, ${listing.city} · listed by ${owner?.name ?? 'unknown owner'}`}
        back={{ href: '/listings', label: 'Listings' }}
        actions={listing.status === 'pending' ? <ListingDecision listing={listing} ownerVerified={owner?.verification === 'verified'} /> : <StatusBadge status={listing.status} />}
      />

      {listing.status === 'rejected' && listing.rejectionReason ? (
        <div className="mb-6 flex gap-3 rounded-[var(--radius-card)] border border-danger/30 bg-danger-soft p-4 text-sm text-danger" role="status">
          <CircleAlert size={18} aria-hidden className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Rejected{listing.reviewedAt ? ` on ${formatDateTime(listing.reviewedAt)}` : ''}</p>
            <p className="mt-0.5">{listing.rejectionReason}</p>
          </div>
        </div>
      ) : null}
      {listing.modelId === 'other' ? (
        <div className="mb-6 flex gap-3 rounded-[var(--radius-card)] border border-warning/30 bg-warning-soft p-4 text-sm text-warning" role="status">
          <CircleAlert size={18} aria-hidden className="mt-0.5 shrink-0" />
          <p>The owner chose <strong>Other</strong> because the model isn’t in the list. Check the description and papers, and add the model under Bike Models if it’s new.</p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader title="Bike photos" description={`${listing.photoCount} uploaded (6 required${extraPhotos ? `, ${extraPhotos} extra` : ''}).`} />
            <ul className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
              {BIKE_PHOTO_SLOTS.map((slot) => (
                <li key={slot} className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-dashed border-line-strong bg-raised text-ink-muted">
                  <Camera size={22} aria-hidden />
                  <span className="text-xs font-semibold text-ink-secondary">{humanize(slot)}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-5 py-3 text-xs text-ink-muted">Placeholders: real photos appear here once secure uploads are built.</p>
          </Card>

          <Card>
            <CardHeader title="Papers" description="Registration front, back and tax token are required. Insurance is optional." />
            <ul className="divide-y divide-line">
              {PAPER_SLOTS.map((slot) => {
                const uploaded = listing.papers[slot];
                const required = REQUIRED_PAPERS.includes(slot);
                return (
                  <li key={slot} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span className="flex items-center gap-2 text-ink">
                      <FileText size={16} aria-hidden className="text-ink-muted" />
                      {PAPER_LABELS[slot]}
                      {!required ? <span className="text-xs text-ink-muted">(optional)</span> : null}
                    </span>
                    {uploaded ? (
                      <Badge tone="info" icon={FileCheck}>Uploaded</Badge>
                    ) : (
                      <span className={`text-xs font-semibold ${required ? 'text-danger' : 'text-ink-muted'}`}>{required ? 'Missing' : 'Not added'}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Owner’s description" />
            <p className="px-5 py-4 text-sm leading-relaxed text-ink-secondary">{listing.description}</p>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Bike details" />
            <DetailList
              items={[
                { label: 'Model', value: name },
                { label: 'Category', value: model ? (lookups.categories.get(model.categoryId)?.label ?? '—') : 'Needs review' },
                { label: 'Engine', value: model ? `${model.engineCc} cc` : '—' },
                { label: 'Year', value: listing.year },
                { label: 'Colour', value: listing.color },
                { label: 'Mileage', value: `${formatCount(listing.mileageKm)} km` },
                { label: 'Condition', value: humanize(listing.condition) },
                { label: 'Plate', value: listing.registrationNumber },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Pricing" description={`Owner receives ${formatPercent(1 - COMMISSION_RATE)} after BairHo’s commission.`} />
            <DetailList
              items={[
                { label: 'Per hour', value: `${formatBDT(listing.pricing.hour)} · owner ${formatBDT(ownerPayout(listing.pricing.hour))}` },
                { label: 'Per day', value: `${formatBDT(listing.pricing.day)} · owner ${formatBDT(ownerPayout(listing.pricing.day))}` },
                { label: 'Per month', value: `${formatBDT(listing.pricing.month)} · owner ${formatBDT(ownerPayout(listing.pricing.month))}` },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Owner" />
            <DetailList
              items={[
                { label: 'Name', value: owner ? <Link href={`/users/${owner.id}`} className="hover:underline">{owner.name}</Link> : '—' },
                { label: 'ID check', value: owner ? <StatusBadge status={owner.verification} context="verification" /> : '—' },
                { label: 'Phone', value: owner?.phone ?? '—' },
                { label: 'Submitted', value: formatDateTime(listing.submittedAt) },
                { label: 'Bookings', value: bookings.length },
              ]}
            />
          </Card>
        </div>
      </div>
    </>
  );
}
