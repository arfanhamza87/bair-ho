import { formatBDT } from '@bairho/shared';

describe('formatBDT', () => {
  it('formats small amounts without separators', () => {
    expect(formatBDT(0)).toBe('৳0');
    expect(formatBDT(950)).toBe('৳950');
  });

  it('uses South Asian digit grouping', () => {
    expect(formatBDT(1500)).toBe('৳1,500');
    expect(formatBDT(150000)).toBe('৳1,50,000');
    expect(formatBDT(12345678)).toBe('৳1,23,45,678');
  });

  it('rounds to whole taka and handles negatives', () => {
    expect(formatBDT(1499.6)).toBe('৳1,500');
    expect(formatBDT(-2500)).toBe('-৳2,500');
  });

  it('rejects non-finite values', () => {
    expect(() => formatBDT(Number.NaN)).toThrow(RangeError);
  });
});
