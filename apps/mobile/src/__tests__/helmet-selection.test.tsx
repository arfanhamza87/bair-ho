import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchHelmets } from '@/features/helmets/api';
import { HelmetSelectionView } from '@/features/helmets/components/HelmetSelectionView';
import {
  canAdd,
  changeQuantity,
  dailyTotal,
  describeSelections,
  totalQuantity,
} from '@/features/helmets/selection';
import type { Helmet, HelmetSelection } from '@/types/helmet';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

let helmets: Helmet[];
const byId = (id: string) => helmets.find((helmet) => helmet.id === id)!;

beforeAll(async () => {
  helmets = await fetchHelmets();
});

describe('helmet selection rules', () => {
  it('adds up to 2 helmets in total (rider + passenger)', () => {
    let selections: HelmetSelection[] = [];
    selections = changeQuantity(selections, byId('hm-ff-pro'), 'M', 1);
    selections = changeQuantity(selections, byId('hm-open-city'), 'L', 1);
    expect(totalQuantity(selections)).toBe(2);
    // A third helmet is refused.
    expect(canAdd(selections, byId('hm-modular'), 'M')).toBe(false);
    expect(changeQuantity(selections, byId('hm-modular'), 'M', 1)).toEqual(selections);
  });

  it('allows two of the same helmet and size', () => {
    let selections: HelmetSelection[] = [];
    selections = changeQuantity(selections, byId('hm-ff-pro'), 'L', 1);
    selections = changeQuantity(selections, byId('hm-ff-pro'), 'L', 1);
    expect(selections).toEqual([{ helmetId: 'hm-ff-pro', size: 'L', quantity: 2 }]);
    expect(describeSelections(selections, helmets)).toBe('2 × Full Face Pro (L)');
  });

  it('respects stock per size', () => {
    // Modular Flip-Up has 1 in size S and none in XL.
    let selections: HelmetSelection[] = [];
    selections = changeQuantity(selections, byId('hm-modular'), 'S', 1);
    expect(canAdd(selections, byId('hm-modular'), 'S')).toBe(false);
    expect(canAdd([], byId('hm-modular'), 'XL')).toBe(false);
  });

  it('removing to zero drops the line', () => {
    const selections = changeQuantity([{ helmetId: 'hm-ff-pro', size: 'M', quantity: 1 }], byId('hm-ff-pro'), 'M', -1);
    expect(selections).toEqual([]);
  });

  it('prices helmets per day by model', () => {
    const selections: HelmetSelection[] = [
      { helmetId: 'hm-ff-pro', size: 'M', quantity: 1 }, // ৳60
      { helmetId: 'hm-modular', size: 'L', quantity: 1 }, // ৳70
    ];
    expect(dailyTotal(selections, helmets)).toBe(130);
  });
});

function Harness({ onDone }: { onDone: () => void }) {
  const [selections, setSelections] = useState<HelmetSelection[]>([]);
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <HelmetSelectionView
        helmets={helmets}
        selections={selections}
        onChange={setSelections}
        onDone={onDone}
        onBack={() => undefined}
      />
    </SafeAreaProvider>
  );
}

describe('HelmetSelectionView', () => {
  it('shows helmet names, categories, prices and size availability', async () => {
    await render(<Harness onDone={jest.fn()} />);
    expect(screen.getByText('Full Face Pro')).toBeTruthy();
    expect(screen.getByText('Modular Flip-Up')).toBeTruthy();
    expect(screen.getByText('Open Face City')).toBeTruthy();
    // Full Face Sport has no size S in stock.
    expect(screen.getByRole('radio', { name: 'Full Face Sport size S, out of stock' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
    expect(screen.getByRole('radio', { name: 'Full Face Pro size M, 6 available' })).toBeTruthy();
  });

  it('filters by category', async () => {
    await render(<Harness onDone={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Open Face' }));
    expect(screen.queryByText('Full Face Pro')).toBeNull();
    expect(screen.getByText('Open Face City')).toBeTruthy();
    expect(screen.getByText('Open Face Classic')).toBeTruthy();
  });

  it('cannot finish until 2 helmets are chosen, then Done works', async () => {
    const onDone = jest.fn();
    await render(<Harness onDone={onDone} />);
    expect(screen.getByLabelText('0 of 2 helmets chosen')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Choose 2 more helmets' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );

    // Full Face Pro: default size S → pick M, add one.
    await fireEvent.press(screen.getByRole('radio', { name: 'Full Face Pro size M, 6 available' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add one Full Face Pro, size M' }));
    expect(screen.getByLabelText('1 of 2 helmets chosen')).toBeTruthy();

    // Open Face City: size L, add one.
    await fireEvent.press(screen.getByRole('radio', { name: 'Open Face City size L, 5 available' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add one Open Face City, size L' }));
    expect(screen.getByLabelText('2 of 2 helmets chosen')).toBeTruthy();
    expect(screen.getByText('Full Face Pro (M), Open Face City (L) · ৳100/day')).toBeTruthy();

    // A third helmet cannot be added.
    expect(screen.getByRole('button', { name: 'Add one Modular Flip-Up, size S' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenCalled();
  });
});
