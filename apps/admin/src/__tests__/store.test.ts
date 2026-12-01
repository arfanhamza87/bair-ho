import { periodsOverlap } from '@bairho/shared';
import { describe, expect, it } from 'vitest';

import { adminReducer, initialAdminState } from '@/lib/store';

describe('adminReducer', () => {
  it('approves and rejects listings', () => {
    let state = initialAdminState();
    state = adminReducer(state, { type: 'listing/approve', id: 'bk-101', at: '2026-12-01T10:00:00Z' });
    expect(state.listings.find((l) => l.id === 'bk-101')).toMatchObject({ status: 'approved', reviewedAt: '2026-12-01T10:00:00Z' });

    state = adminReducer(state, { type: 'listing/reject', id: 'bk-102', reason: 'Papers unclear', at: '2026-12-01T11:00:00Z' });
    expect(state.listings.find((l) => l.id === 'bk-102')).toMatchObject({ status: 'rejected', rejectionReason: 'Papers unclear' });
  });

  it('refuses to delete a category, brand or model that is still used', () => {
    const state = initialAdminState();
    expect(adminReducer(state, { type: 'category/delete', id: 'sport' })).toBe(state);
    expect(adminReducer(state, { type: 'brand/delete', id: 'yamaha' })).toBe(state);
    expect(adminReducer(state, { type: 'model/delete', id: 'yamaha-r15-v4' })).toBe(state);
  });

  it('adds, edits and deletes unused catalogue items', () => {
    let state = initialAdminState();
    state = adminReducer(state, { type: 'brand/save', brand: { id: 'tvs', name: 'TVS', country: 'India' } });
    state = adminReducer(state, { type: 'brand/save', brand: { id: 'tvs', name: 'TVS Motor', country: 'India' } });
    expect(state.brands.filter((b) => b.id === 'tvs')).toEqual([{ id: 'tvs', name: 'TVS Motor', country: 'India' }]);
    state = adminReducer(state, { type: 'brand/delete', id: 'tvs' });
    expect(state.brands.some((b) => b.id === 'tvs')).toBe(false);
  });

  it('suspends users and resolves disputes', () => {
    let state = initialAdminState();
    state = adminReducer(state, { type: 'user/setStatus', id: 'ren-001', status: 'suspended' });
    expect(state.users.find((u) => u.id === 'ren-001')?.accountStatus).toBe('suspended');
    const disputeId = state.disputes[0]!.id;
    state = adminReducer(state, { type: 'dispute/update', id: disputeId, status: 'resolved', resolution: 'Refunded ৳500' });
    expect(state.disputes[0]).toMatchObject({ status: 'resolved', resolution: 'Refunded ৳500' });
  });
});

describe('sample data', () => {
  const state = initialAdminState();

  it('never double-books a bike', () => {
    const live = state.bookings.filter((b) => !['cancelled', 'rejected', 'expired'].includes(b.status));
    for (const a of live) {
      for (const b of live) {
        if (a.id >= b.id || a.listingId !== b.listingId) continue;
        const period = (x: typeof a) => ({ pickupAt: new Date(x.pickupAt), returnAt: new Date(x.returnAt) });
        expect(periodsOverlap(period(a), period(b)), `${a.id} overlaps ${b.id}`).toBe(false);
      }
    }
  });

  it('has unique ids and references, and only references real records', () => {
    expect(new Set(state.bookings.map((b) => b.reference)).size).toBe(state.bookings.length);
    expect(new Set(state.users.map((u) => u.id)).size).toBe(state.users.length);
    const users = new Set(state.users.map((u) => u.id));
    const listings = new Set(state.listings.map((l) => l.id));
    for (const b of state.bookings) {
      expect(users.has(b.renterId) && users.has(b.ownerId) && listings.has(b.listingId)).toBe(true);
    }
  });

  it('covers every status the screens show', () => {
    const statuses = new Set(state.bookings.map((b) => b.status));
    for (const s of ['pending', 'accepted', 'active', 'completed', 'cancelled']) expect(statuses.has(s as never), s).toBe(true);
    expect(state.listings.some((l) => l.status === 'pending')).toBe(true);
    expect(state.disputes.some((d) => d.status === 'open')).toBe(true);
  });
});
