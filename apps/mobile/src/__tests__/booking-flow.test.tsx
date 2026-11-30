import { calculateQuote } from '@bairho/shared';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchBike, fetchRentalSettings } from '@/features/bikes/api';
import { emptyDraft, type BookingDraft } from '@/features/booking/BookingDraftProvider';
import { BookingFormView } from '@/features/booking/components/BookingFormView';
import { BookingReviewView } from '@/features/booking/components/BookingReviewView';
import { BookingSuccessView } from '@/features/booking/components/BookingSuccessView';
import { SafetyAgreementView } from '@/features/booking/components/SafetyAgreementView';
import { fetchHelmets } from '@/features/helmets/api';
import type { Bike, RentalSettings } from '@/types/bike';
import type { Helmet, HelmetSelection } from '@/types/helmet';
import { formatLongDate } from '@/utils/dates';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const NOW = new Date(2026, 11, 1, 9, 0); // Tue 1 Dec 2026, 09:00
const day = (d: number) => new Date(2026, 11, d);
const button = (name: string | RegExp) => screen.getByRole('button', { name });

/** Full Face Pro (৳60) + Open Face City (৳40) = ৳100/day. */
const TWO_HELMETS: HelmetSelection[] = [
  { helmetId: 'hm-ff-pro', size: 'M', quantity: 1 },
  { helmetId: 'hm-open-city', size: 'L', quantity: 1 },
];

let bike: Bike;
let settings: RentalSettings;
let helmets: Helmet[];

beforeAll(async () => {
  bike = (await fetchBike('bk-002'))!; // Yamaha FZS V3: ৳180/h, ৳1,200/day, ৳24,000/month, delivery available
  settings = await fetchRentalSettings();
  helmets = await fetchHelmets();
});

function Harness({
  onReview,
  initial,
  onChooseHelmets = () => undefined,
}: {
  onReview: () => void;
  initial?: Partial<BookingDraft>;
  onChooseHelmets?: () => void;
}) {
  const [draft, setDraft] = useState<BookingDraft>({ ...emptyDraft(bike.id), ...initial });
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <BookingFormView
        bike={bike}
        settings={settings}
        helmets={helmets}
        draft={draft}
        onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        onReview={onReview}
        onChooseHelmets={onChooseHelmets}
        onBack={() => undefined}
        now={() => NOW}
      />
    </SafeAreaProvider>
  );
}

async function pickDateTime(field: 'Pickup' | 'Return', date: Date, time: string) {
  await fireEvent.press(button(new RegExp(`^${field}: `)));
  await fireEvent.press(button(formatLongDate(date)));
  await fireEvent.press(button(time));
  await fireEvent.press(button(/^Set /));
}

describe('booking form', () => {
  it('blocks review and lists what is missing, including helmets', async () => {
    const onReview = jest.fn();
    await render(<Harness onReview={onReview} />);
    expect(screen.getByText(/to see your total/)).toBeTruthy();

    await fireEvent.press(button('Review booking'));
    expect(onReview).not.toHaveBeenCalled();
    expect(screen.getByText('Please fix the 4 highlighted items.')).toBeTruthy();
    expect(screen.getByText('Choose hourly, daily or monthly rental.')).toBeTruthy();
    expect(screen.getByText(/Choose 2 helmets.*Both are required/)).toBeTruthy();
  });

  it('opens helmet selection from the form', async () => {
    const onChooseHelmets = jest.fn();
    await render(<Harness onReview={jest.fn()} onChooseHelmets={onChooseHelmets} />);
    await fireEvent.press(button('Choose helmets, 0 of 2 chosen'));
    expect(onChooseHelmets).toHaveBeenCalled();
  });

  it('completes a daily booking with live pricing', async () => {
    const onReview = jest.fn();
    await render(<Harness onReview={onReview} initial={{ helmets: TWO_HELMETS }} />);

    expect(button('Helmets: Full Face Pro (M), Open Face City (L). Change')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: /^Daily/ }));
    await pickDateTime('Pickup', day(2), '10:00 AM');
    await pickDateTime('Return', day(4), '10:00 AM');

    // 2 days × ৳1,200 + helmets (৳60 + ৳40) × 2 days + ৳500 booking fee + deposit 50% of ৳2,400.
    expect(screen.getByLabelText(/^Motorcycle rental, 2 days × ৳1,200\/day: ৳2,400$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Helmets .*Full Face Pro \(M\), Open Face City \(L\) · 2 days: ৳200$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Delivery, You pick up the bike: Free$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Platform service fee, BairHo booking fee, per booking: ৳500$/)).toBeTruthy();
    expect(screen.getByText('Security deposit (refundable)')).toBeTruthy();
    expect(screen.getByLabelText('Total payable: ৳4,300')).toBeTruthy();

    await fireEvent.press(button('Review booking'));
    expect(onReview).toHaveBeenCalledTimes(1);
  });

  it('adds the delivery charge and requires an address', async () => {
    const onReview = jest.fn();
    await render(
      <Harness
        onReview={onReview}
        initial={{ period: 'day', pickupAt: new Date(2026, 11, 2, 10), returnAt: new Date(2026, 11, 3, 10), helmets: TWO_HELMETS }}
      />,
    );
    await fireEvent.press(screen.getByRole('radio', { name: /^Doorstep delivery/ }));
    expect(screen.getByLabelText(/^Delivery, Doorstep delivery by BairHo staff: ৳150$/)).toBeTruthy();

    await fireEvent.press(button('Review booking'));
    expect(onReview).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter the full delivery address/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Delivery address'), 'House 12, Road 5, Mirpur 10');
    await fireEvent.press(button('Review booking'));
    expect(onReview).toHaveBeenCalledTimes(1);
  });

  it('does not offer return times before pickup on the same day', async () => {
    await render(<Harness onReview={jest.fn()} initial={{ pickupAt: new Date(2026, 11, 2, 15) }} />);
    await fireEvent.press(button(/^Return: /));
    await fireEvent.press(button(formatLongDate(day(2))));
    expect(button('2:00 PM').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(button('3:00 PM').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(button('3:30 PM').props.accessibilityState).toEqual(expect.objectContaining({ disabled: false }));
  });

  it('does not offer past days or pickup slots within the next hour', async () => {
    await render(<Harness onReview={jest.fn()} />);
    await fireEvent.press(button(/^Pickup: /));
    // The calendar opens on December and cannot go back to past months.
    expect(button('Previous month').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(screen.queryByRole('button', { name: formatLongDate(new Date(2026, 10, 30)) })).toBeNull();
    await fireEvent.press(button(formatLongDate(day(1))));
    expect(button('9:30 AM').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    expect(button('10:00 AM').props.accessibilityState).toEqual(expect.objectContaining({ disabled: false }));
  });

  it('flags a monthly booking that is too short', async () => {
    const onReview = jest.fn();
    await render(
      <Harness
        onReview={onReview}
        initial={{ period: 'month', pickupAt: new Date(2026, 11, 2, 10), returnAt: new Date(2026, 11, 9, 10), helmets: TWO_HELMETS }}
      />,
    );
    await fireEvent.press(button('Review booking'));
    expect(onReview).not.toHaveBeenCalled();
    expect(screen.getByText(/Monthly rentals are at least 30 days/)).toBeTruthy();
  });
});

describe('review, safety agreement and success', () => {
  const draft: BookingDraft = {
    ...emptyDraft('bk-002'),
    period: 'day',
    pickupAt: new Date(2026, 11, 2, 10),
    returnAt: new Date(2026, 11, 4, 10),
    helmets: TWO_HELMETS,
  };
  const quoteFor = () =>
    calculateQuote({
      pricing: bike.pricing,
      period: 'day',
      pickupAt: draft.pickupAt!,
      returnAt: draft.returnAt!,
      helmetDailyTotal: 100,
      delivery: false,
      deliveryFee: settings.deliveryFee,
      depositRate: settings.depositRate,
      serviceFee: settings.serviceFee,
    });

  it('review shows the summary, a verification reminder, and supports edit and continue', async () => {
    const onEdit = jest.fn();
    const onContinue = jest.fn();
    const onVerify = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <BookingReviewView
          bike={bike}
          settings={settings}
          draft={{ ...draft, period: 'day', pickupAt: draft.pickupAt!, returnAt: draft.returnAt! }}
          quote={quoteFor()}
          helmetDescription="Full Face Pro (M), Open Face City (L)"
          onEdit={onEdit}
          onContinue={onContinue}
          onVerify={onVerify}
        />
      </SafeAreaProvider>,
    );
    expect(screen.getByLabelText('Duration: Daily · 2 days')).toBeTruthy();
    expect(screen.getByLabelText('Pickup: Wed, 2 Dec · 10:00 AM')).toBeTruthy();
    expect(screen.getByLabelText('Helmets: Full Face Pro (M), Open Face City (L)')).toBeTruthy();
    expect(screen.getByLabelText('Total payable: ৳4,300')).toBeTruthy();

    await fireEvent.press(button('Verify your NID and driving licence before pickup'));
    expect(onVerify).toHaveBeenCalled();
    await fireEvent.press(button('Edit booking'));
    expect(onEdit).toHaveBeenCalled();
    await fireEvent.press(button('Continue to safety agreement'));
    expect(onContinue).toHaveBeenCalled();
  });

  it('safety agreement lists the rules and requires the checkbox', async () => {
    const onAccept = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <SafetyAgreementView onAccept={onAccept} onBack={() => undefined} />
      </SafeAreaProvider>,
    );
    for (const rule of [
      'Helmet is mandatory',
      'Valid driving licence is mandatory',
      'Maximum speed: 80 km/h',
      'No overspeeding',
      'No reckless riding',
      'Follow traffic laws',
      'Authorized riders only',
      'Return on time',
    ]) {
      expect(screen.getByText(rule)).toBeTruthy();
    }

    const accept = button('Accept and confirm booking');
    expect(accept.props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    await fireEvent.press(accept);
    expect(onAccept).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('checkbox', { name: /I have read and agree/ }));
    await fireEvent.press(button('Accept and confirm booking'));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('success shows the reference, the agreement confirmation and totals', async () => {
    const onDone = jest.fn();
    const onViewBooking = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <BookingSuccessView
          bike={bike}
          booking={{
            reference: 'BH-261201-7KQ4',
            createdAt: NOW,
            draft,
            quote: quoteFor(),
            agreementAcceptedAt: new Date(2026, 11, 1, 9, 5),
          }}
          onDone={onDone}
          onViewBooking={onViewBooking}
        />
      </SafeAreaProvider>,
    );
    expect(screen.getByText('BH-261201-7KQ4')).toBeTruthy();
    expect(screen.getByLabelText('Safety agreement accepted on Tue, 1 Dec · 9:05 AM')).toBeTruthy();
    expect(screen.getByText('Includes a refundable deposit of ৳1,200')).toBeTruthy();
    await fireEvent.press(button('View booking'));
    expect(onViewBooking).toHaveBeenCalled();
    await fireEvent.press(button('Back to home'));
    expect(onDone).toHaveBeenCalled();
  });
});
