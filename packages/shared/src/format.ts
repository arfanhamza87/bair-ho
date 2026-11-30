import { MARKET } from './constants';

/**
 * Formats an amount in Bangladeshi Taka, e.g. 1500 -> "৳1,500".
 * Amounts are whole taka; fractional values are rounded.
 * Uses the South Asian digit grouping (1,00,000) that Bangladeshi users expect.
 */
export function formatBDT(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatBDT received a non-finite amount: ${amount}`);
  }
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}${MARKET.currencySymbol}${groupSouthAsian(Math.abs(rounded))}`;
}

/** 1234567 -> "12,34,567". Implemented manually so it does not depend on device Intl support. */
function groupSouthAsian(value: number): string {
  const digits = String(value);
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`;
}
