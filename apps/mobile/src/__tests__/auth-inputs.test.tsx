import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { Checkbox } from '@/components/ui/Checkbox';
import { OtpInput } from '@/components/ui/OtpInput';

function ControlledOtp({ onComplete }: { onComplete: (code: string) => void }) {
  const [code, setCode] = useState('');
  return <OtpInput value={code} onChangeText={setCode} onComplete={onComplete} />;
}

describe('OtpInput', () => {
  it('keeps digits only, caps at 6 and reports completion once', async () => {
    const onComplete = jest.fn();
    await render(<ControlledOtp onComplete={onComplete} />);
    const input = screen.getByTestId('otp-input');

    await fireEvent.changeText(input, '12a3');
    expect(screen.getByLabelText('Verification code, 3 of 6 digits entered')).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();

    await fireEvent.changeText(input, '12345678');
    expect(screen.getByLabelText('Verification code, 6 of 6 digits entered')).toBeTruthy();
    expect(onComplete).toHaveBeenCalledWith('123456');
    // Each box shows its digit.
    for (const digit of ['1', '2', '3', '4', '5', '6']) {
      expect(screen.getByText(digit)).toBeTruthy();
    }
  });

  it('shows an error message', async () => {
    await render(<OtpInput value="" onChangeText={() => undefined} error="That code is wrong" />);
    expect(screen.getByText('That code is wrong')).toBeTruthy();
  });
});

describe('Checkbox', () => {
  it('toggles and exposes its checked state', async () => {
    const onChange = jest.fn();
    const { rerender } = await render(
      <Checkbox checked={false} onChange={onChange} label="Keep me signed in" />,
    );
    const box = screen.getByRole('checkbox', { name: 'Keep me signed in' });
    expect(box.props.accessibilityState).toEqual(expect.objectContaining({ checked: false }));

    await fireEvent.press(box);
    expect(onChange).toHaveBeenCalledWith(true);

    await rerender(<Checkbox checked onChange={onChange} label="Keep me signed in" />);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Keep me signed in' }));
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('shows a validation error', async () => {
    await render(
      <Checkbox checked={false} onChange={() => undefined} label="Accept terms" error="Please accept" />,
    );
    expect(screen.getByText('Please accept')).toBeTruthy();
  });
});
