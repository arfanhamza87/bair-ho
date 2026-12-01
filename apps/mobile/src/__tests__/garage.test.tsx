import {
  earningsSummary,
  keptRentalOnLateCancel,
  requestStatus,
  responseDeadline,
  weeklyPayouts,
} from '@bairho/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchBikes, fetchRentalSettings } from '@/features/bikes/api';
import { fetchSampleGarage } from '@/features/garage/api';
import { AvailabilityCalendar } from '@/features/garage/components/AvailabilityCalendar';
import { GarageDashboard, type GarageSection } from '@/features/garage/components/GarageDashboard';
import { PricingEditView } from '@/features/garage/components/ManageViews';
import { RequestDetailView } from '@/features/garage/components/RequestDetailView';
import { garageStorageKey, GarageProvider, useGarage } from '@/features/garage/GarageProvider';
import {
  acceptBlocker,
  bookedDays,
  buildSampleBike,
  buildSampleRequests,
  dayKey,
  daysOf,
  earningEntries,
  overview,
  payouts,
  requestsForTab,
  statusOf,
  type GarageBike,
  type OwnerRequest,
  type RequestTab,
} from '@/features/garage/model';
import type { Bike, RentalSettings } from '@/types/bike';

jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({ session: { user: { id: 'owner-1' } } }),
}));
jest.mock('@/features/listing/OwnerProvider', () => ({
  useOwner: () => ({ listings: [] }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const NOW = new Date(2026, 11, 1, 9, 0); // Tue 1 Dec 2026, 09:00
const H = 60 * 60 * 1000;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

let bikes: Bike[];
let settings: RentalSettings;
let garageBikes: GarageBike[];
let requests: OwnerRequest[];
const req = (id: string) => requests.find((item) => item.id === id)!;

beforeAll(async () => {
  bikes = await fetchBikes();
  settings = await fetchRentalSettings();
  const sample = fetchSampleGarage();
  garageBikes = sample.bikes.map((spec) => buildSampleBike(spec, bikes.find((bike) => bike.id === spec.bikeId)!, NOW));
  requests = buildSampleRequests(sample.requests, bikes, settings, NOW);
});

describe('owner rules (shared)', () => {
  const base = { requestedAt: new Date(NOW.getTime() - 2 * H), pickupAt: new Date(NOW.getTime() + 48 * H), returnAt: new Date(NOW.getTime() + 72 * H), decision: null, cancelledAt: null };

  it('a request is pending for 12 hours, then expires', () => {
    expect(requestStatus(base, NOW)).toBe('pending');
    expect(requestStatus(base, new Date(NOW.getTime() + 10 * H))).toBe('expired');
  });

  it('the deadline is never after pickup', () => {
    const soon = { ...base, pickupAt: new Date(NOW.getTime() + 3 * H) };
    expect(responseDeadline(soon)).toEqual(soon.pickupAt);
  });

  it('accepted → active → completed by dates; rejected and cancelled win', () => {
    const accepted = { ...base, decision: 'accepted' as const };
    expect(requestStatus(accepted, NOW)).toBe('accepted');
    expect(requestStatus(accepted, new Date(NOW.getTime() + 50 * H))).toBe('active');
    expect(requestStatus(accepted, new Date(NOW.getTime() + 80 * H))).toBe('completed');
    expect(requestStatus({ ...base, decision: 'rejected' }, NOW)).toBe('rejected');
    expect(requestStatus({ ...accepted, cancelledAt: NOW }, NOW)).toBe('cancelled');
  });

  it('late cancellation: owner gets 70% of the 50% rental kept', () => {
    expect(keptRentalOnLateCancel(3000)).toBe(1500);
    expect(earningsSummary([{ rentalCharge: 3000, outcome: 'late_cancel' }])).toEqual({
      gross: 3000,
      refundAdjustments: -1500,
      commission: -450,
      net: 1050,
    });
    expect(earningsSummary([{ rentalCharge: 2000, outcome: 'completed' }]).net).toBe(1400);
  });

  it('payouts are grouped Monday–Sunday and paid the next Monday', () => {
    const list = weeklyPayouts(
      [
        { earnedAt: new Date(2026, 10, 24, 12), amount: 1000 }, // Tue 24 Nov
        { earnedAt: new Date(2026, 10, 29, 12), amount: 500 }, // Sun 29 Nov (same week)
        { earnedAt: new Date(2026, 10, 30, 12), amount: 700 }, // Mon 30 Nov (this week)
      ],
      NOW,
    );
    expect(list.map((payout) => [dayKey(payout.weekStart), payout.amount, payout.rentals, payout.status])).toEqual([
      ['2026-11-30', 700, 1, 'in_progress'],
      ['2026-11-23', 1500, 2, 'paid'],
    ]);
    expect(dayKey(list[1]!.payoutDate)).toBe('2026-11-30');
  });
});

describe('garage model', () => {
  it('sample requests fill every tab', () => {
    const count = (tab: RequestTab) => requestsForTab(requests, tab, NOW).length;
    expect([count('pending'), count('accepted'), count('rejected'), count('active'), count('completed')]).toEqual([3, 2, 4, 1, 9]);
    expect(statusOf(req('rq-04'), NOW)).toBe('expired');
  });

  it('earnings count completed rentals and the late cancellation, not the early one', () => {
    const entries = earningEntries(requests, NOW);
    expect(entries).toHaveLength(10);
    expect(entries.find((entry) => entry.request.id === 'rq-18')?.outcome).toBe('late_cancel');
    expect(entries.some((entry) => entry.request.id === 'rq-19')).toBe(false);
    const stats = overview(garageBikes, requests, NOW, 0.3);
    expect(stats).toEqual(expect.objectContaining({ bikes: 3, activeRentals: 1, pendingRequests: 3, completedRentals: 9 }));
    expect(stats.net).toBeLessThan(stats.gross);
    const paid = payouts(requests, NOW, 0.3);
    expect(paid.reduce((sum, payout) => sum + payout.amount, 0)).toBe(stats.net);
  });

  it('days and booked days', () => {
    expect(daysOf(new Date(2026, 11, 3, 10), new Date(2026, 11, 5, 10))).toEqual(['2026-12-03', '2026-12-04', '2026-12-05']);
    expect(daysOf(new Date(2026, 11, 3, 10), new Date(2026, 11, 4, 0))).toEqual(['2026-12-03']);
    // rq-07 (active, bk-007) covers today.
    expect(bookedDays(requests, 'bk-007', NOW).has(dayKey(NOW))).toBe(true);
  });

  it('cannot accept a request that overlaps an accepted booking or a blocked day', () => {
    const bike007 = garageBikes.find((bike) => bike.id === 'bk-007')!;
    // rq-01 (bk-007, +2d → +4d) is free.
    expect(acceptBlocker(req('rq-01'), requests, bike007, NOW)).toBeNull();
    const clash = { ...req('rq-01'), id: 'x', pickupAt: new Date(NOW.getTime() - 2 * H), returnAt: new Date(NOW.getTime() + 2 * H) };
    expect(acceptBlocker(clash, requests, bike007, NOW)).toMatch(/Rakib Islam/);
    const blocked = { ...bike007, blockedDates: [dayKey(req('rq-01').pickupAt)] };
    expect(acceptBlocker(req('rq-01'), requests, blocked, NOW)).toMatch(/blocked/);
  });
});

describe('GarageDashboard', () => {
  function Harness({
    onOpenRequest = jest.fn(),
    onAddBike = () => undefined,
    onContinueDraft,
    list = garageBikes,
  }: {
    onOpenRequest?: (id: string) => void;
    onAddBike?: () => void;
    onContinueDraft?: () => void;
    list?: GarageBike[];
  }) {
    const [section, setSection] = useState<GarageSection>('overview');
    const [tab, setTab] = useState<RequestTab>('pending');
    return (
      <GarageDashboard
        bikes={list}
        requests={requests}
        payouts={payouts(requests, NOW, 0.3)}
        now={NOW}
        commissionRate={0.3}
        section={section}
        onChangeSection={setSection}
        requestTab={tab}
        onChangeRequestTab={setTab}
        onOpenBike={() => undefined}
        onOpenRequest={onOpenRequest}
        onAddBike={onAddBike}
        onContinueDraft={onContinueDraft}
        draftTitle={onContinueDraft ? 'Honda CB Hornet 160R' : undefined}
        payoutAccount="••••5678"
      />
    );
  }

  it('bikes section starts with an Add bike button', async () => {
    const onAddBike = jest.fn();
    await render(<Harness onAddBike={onAddBike} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Bikes' }));
    await fireEvent.press(button('Add bike'));
    expect(onAddBike).toHaveBeenCalledTimes(1);
  });

  it('with no bikes the button says List your first bike', async () => {
    await render(<Harness list={[]} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Bikes' }));
    expect(button('List your first bike')).toBeTruthy();
    expect(screen.getByText('No bikes yet')).toBeTruthy();
  });

  it('an unfinished draft replaces the add button and explains why', async () => {
    const onContinueDraft = jest.fn();
    await render(<Harness onContinueDraft={onContinueDraft} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Bikes' }));
    expect(screen.queryByRole('button', { name: 'Add bike' })).toBeNull();
    expect(screen.getByText('Finish this draft to add another bike.')).toBeTruthy();
    await fireEvent.press(button('Continue'));
    expect(onContinueDraft).toHaveBeenCalledTimes(1);
  });

  it('overview shows the six numbers and requests waiting', async () => {
    await render(<Harness />);
    expect(screen.getByLabelText('Bikes listed: 3')).toBeTruthy();
    expect(screen.getByLabelText('Pending requests: 3')).toBeTruthy();
    expect(screen.getByLabelText('Completed rentals: 9')).toBeTruthy();
    expect(screen.getByLabelText(/^Gross rental value: ৳/)).toBeTruthy();
    expect(screen.getByLabelText(/^Estimated earnings: ৳/)).toBeTruthy();
    expect(screen.getByText('Needs your answer')).toBeTruthy();
  });

  it('switches to requests and filters by tab', async () => {
    const onOpenRequest = jest.fn();
    await render(<Harness onOpenRequest={onOpenRequest} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Requests' }));
    expect(button('Pending (3)')).toBeTruthy();
    await fireEvent.press(button('Rejected (4)'));
    expect(screen.getByText('Expired')).toBeTruthy();
    expect(screen.getAllByText('Cancelled by renter')).toHaveLength(2);
    await fireEvent.press(button(/^Imran Hossain/));
    expect(onOpenRequest).toHaveBeenCalledWith('rq-08');
  });

  it('earnings show the breakdown and weekly bKash payouts', async () => {
    await render(<Harness />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Earnings' }));
    expect(screen.getByLabelText(/^Refund adjustments: −৳/)).toBeTruthy();
    expect(screen.getByLabelText(/^Platform commission \(30%\): −৳/)).toBeTruthy();
    expect(screen.getByLabelText(/^Net estimated earnings: ৳/)).toBeTruthy();
    expect(screen.getByText(/Paid every Monday to bKash ••••5678/)).toBeTruthy();
    expect(screen.getAllByText('Paid').length).toBeGreaterThan(0);
  });
});

describe('RequestDetailView', () => {
  const renderRequest = (id: string, props: Partial<React.ComponentProps<typeof RequestDetailView>> = {}) =>
    render(
      <SafeAreaProvider initialMetrics={metrics}>
        <RequestDetailView
          request={req(id)}
          bike={garageBikes.find((bike) => bike.id === req(id).bikeId)}
          status={statusOf(req(id), NOW)}
          now={NOW}
          commissionRate={0.3}
          acceptBlocker={null}
          onAccept={() => undefined}
          onReject={() => undefined}
          onBack={() => undefined}
          {...props}
        />
      </SafeAreaProvider>,
    );

  it('accepts a pending request', async () => {
    const onAccept = jest.fn();
    await renderRequest('rq-01', { onAccept });
    expect(screen.getByText(/Answer within 10 h/)).toBeTruthy();
    await fireEvent.press(button('Accept request'));
    expect(onAccept).toHaveBeenCalled();
  });

  it('rejecting needs a reason', async () => {
    const onReject = jest.fn();
    await renderRequest('rq-01', { onReject });
    await fireEvent.press(button('Reject'));
    expect(button('Reject request').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    await fireEvent.press(button('Bike needs servicing'));
    await fireEvent.press(button('Reject request'));
    expect(onReject).toHaveBeenCalledWith('Bike needs servicing');
  });

  it('blocks accepting when there is a clash', async () => {
    await renderRequest('rq-01', { acceptBlocker: 'Overlaps a booking you accepted for Rakib Islam.' });
    expect(button('Accept request').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
  });

  it('shows no actions for a completed booking', async () => {
    await renderRequest('rq-09');
    expect(screen.queryByRole('button', { name: 'Accept request' })).toBeNull();
  });
});

describe('AvailabilityCalendar', () => {
  it('toggles available or blocked days; booked and past days are disabled', async () => {
    const onToggle = jest.fn();
    await render(
      <AvailabilityCalendar
        now={new Date(2026, 11, 10, 9)}
        booked={new Set(['2026-12-12'])}
        blocked={['2026-12-14']}
        availableDays={[0, 1, 2, 3, 4, 5, 6]}
        onToggle={onToggle}
      />,
    );
    await fireEvent.press(button('Friday, 11 December 2026, available'));
    expect(onToggle).toHaveBeenCalledWith('2026-12-11');
    await fireEvent.press(button('Monday, 14 December 2026, blocked by you'));
    expect(onToggle).toHaveBeenCalledWith('2026-12-14');
    expect(button('Saturday, 12 December 2026, booked by a renter').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(button('Wednesday, 2 December 2026, past').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
  });
});

describe('PricingEditView', () => {
  it('validates and saves new prices', async () => {
    const onSave = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <PricingEditView bike={garageBikes[0]!} commissionRate={0.3} onSave={onSave} />
      </SafeAreaProvider>,
    );
    await fireEvent.changeText(screen.getByLabelText('Daily price'), '100');
    await fireEvent.press(button('Save prices'));
    expect(screen.getByText('Daily price should be more than the hourly price')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Daily price'), '2000');
    expect(screen.getByText('You earn ৳1,400 per day')).toBeTruthy();
    await fireEvent.press(button('Save prices'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ day: 2000 }));
  });
});

describe('GarageProvider', () => {
  function Probe() {
    const { ready, requests: list, bikes: owned, decide, editBike } = useGarage();
    const rq = list.find((item) => item.id === 'rq-01');
    const bike = owned.find((item) => item.id === 'bk-007');
    return (
      <>
        <Text>{ready && rq ? `rq-01:${rq.decision ?? 'none'} bk-007:${bike?.status}` : 'loading'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="accept" onPress={() => decide('rq-01', 'accepted')} />
        <Pressable accessibilityRole="button" accessibilityLabel="pause" onPress={() => editBike('bk-007', { paused: true })} />
      </>
    );
  }

  it('saves decisions and bike edits per account', async () => {
    await AsyncStorage.clear();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await render(
      <QueryClientProvider client={client}>
        <GarageProvider>
          <Probe />
        </GarageProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByText('rq-01:none bk-007:live')).toBeTruthy();
    await fireEvent.press(button('accept'));
    await fireEvent.press(button('pause'));
    expect(screen.getByText('rq-01:accepted bk-007:paused')).toBeTruthy();
    const saved = JSON.parse((await AsyncStorage.getItem(garageStorageKey('owner-1'))) ?? '{}');
    expect(saved.decisions['rq-01'].decision).toBe('accepted');
    expect(saved.edits['bk-007'].paused).toBe(true);
  });
});
