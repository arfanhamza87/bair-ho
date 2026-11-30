/**
 * Regression test: card widths in horizontal rows must be set on a plain View.
 * NativeWind does not reliably apply layout styles returned from a Pressable
 * style function, which once made Home/Explore cards stretch off-screen.
 */
import { render, screen } from '@testing-library/react-native';
import { Gauge } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { BikeCard } from '@/components/bike/BikeCard';
import { CategoryCard } from '@/components/bike/CategoryCard';
import { fetchBike } from '@/features/bikes/api';

const widthOfParent = (label: RegExp) => {
  const pressable = screen.getByRole('button', { name: label });
  return StyleSheet.flatten(pressable.parent?.props.style)?.width;
};

describe('card widths', () => {
  it.each(['featured', 'compact', 'list'] as const)('BikeCard %s honours width', async (variant) => {
    const bike = (await fetchBike('bk-001'))!;
    await render(<BikeCard bike={bike} variant={variant} categoryLabel="Sports" width={200} />);
    expect(widthOfParent(/Yamaha R15 V4/)).toBe(200);
  });

  it('BikeCard without width does not add a wrapper', async () => {
    const bike = (await fetchBike('bk-001'))!;
    await render(<BikeCard bike={bike} variant="list" categoryLabel="Sports" />);
    expect(widthOfParent(/Yamaha R15 V4/)).toBeUndefined();
  });

  it('CategoryCard honours width', async () => {
    await render(
      <CategoryCard label="Sports" icon={Gauge} modelCount={5} width={150} />,
    );
    expect(widthOfParent(/Sports: 5 models/)).toBe(150);
  });
});
