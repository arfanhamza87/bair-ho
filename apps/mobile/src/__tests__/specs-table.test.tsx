import { render, screen } from '@testing-library/react-native';

import { SpecsTable } from '@/components/bike/SpecsTable';
import { MOCK_MODELS } from '@/mock-data/catalog';

const model = (id: string) => MOCK_MODELS.find((item) => item.id === id)!;

describe('SpecsTable', () => {
  it('shows published figures', async () => {
    await render(<SpecsTable model={model('suzuki-v-strom-sx')} />);
    expect(screen.getByText('249cc')).toBeTruthy();
    expect(screen.getByText('26.1 bhp @ 9,300 rpm')).toBeTruthy();
    expect(screen.getByText('22.2 Nm @ 7,300 rpm')).toBeTruthy();
    expect(screen.getByText('167 kg')).toBeTruthy();
    expect(screen.getByText('12 L')).toBeTruthy();
    expect(screen.getByText('Dual-channel')).toBeTruthy();
    expect(screen.getByText('Source: BikeBD')).toBeTruthy();
  });

  it('shows a dash instead of guessing missing figures', async () => {
    await render(<SpecsTable model={model('yamaha-fzs-v2')} />);
    expect(screen.getByText('149cc')).toBeTruthy();
    // power, torque, weight, fuel tank and ABS are unknown for this model
    expect(screen.getAllByText('—')).toHaveLength(5);
    expect(screen.getByLabelText('Max power: not available')).toBeTruthy();
  });
});
