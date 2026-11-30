/**
 * Pure helmet-selection rules. A booking needs exactly REQUIRED_HELMETS helmets
 * (rider + passenger); each line is a helmet model + size + quantity.
 */
import { formatBDT, REQUIRED_HELMETS } from '@bairho/shared';

import { HELMET_CATEGORY_LABEL, type Helmet, type HelmetSelection, type HelmetSize } from '@/types/helmet';

export function totalQuantity(selections: readonly HelmetSelection[]): number {
  return selections.reduce((sum, line) => sum + line.quantity, 0);
}

export function quantityOf(selections: readonly HelmetSelection[], helmetId: string, size: HelmetSize): number {
  return selections.find((line) => line.helmetId === helmetId && line.size === size)?.quantity ?? 0;
}

/** Can one more of this helmet/size be added (total limit and stock)? */
export function canAdd(selections: readonly HelmetSelection[], helmet: Helmet, size: HelmetSize): boolean {
  return (
    totalQuantity(selections) < REQUIRED_HELMETS &&
    quantityOf(selections, helmet.id, size) < helmet.stock[size]
  );
}

/** Returns new selections with the quantity of one line changed by delta (lines at 0 are removed). */
export function changeQuantity(
  selections: readonly HelmetSelection[],
  helmet: Helmet,
  size: HelmetSize,
  delta: 1 | -1,
): HelmetSelection[] {
  if (delta === 1 && !canAdd(selections, helmet, size)) return [...selections];
  const current = quantityOf(selections, helmet.id, size);
  const next = Math.max(0, current + delta);
  const others = selections.filter((line) => !(line.helmetId === helmet.id && line.size === size));
  return next > 0 ? [...others, { helmetId: helmet.id, size, quantity: next }] : others;
}

/** Sum of daily prices of all chosen helmets. */
export function dailyTotal(selections: readonly HelmetSelection[], helmets: readonly Helmet[]): number {
  return selections.reduce((sum, line) => {
    const helmet = helmets.find((item) => item.id === line.helmetId);
    return sum + (helmet ? helmet.pricePerDay * line.quantity : 0);
  }, 0);
}

/** "Full Face Pro (M), Open Face City (L)" */
export function describeSelections(selections: readonly HelmetSelection[], helmets: readonly Helmet[]): string {
  return selections
    .map((line) => {
      const helmet = helmets.find((item) => item.id === line.helmetId);
      const name = helmet?.name ?? 'Helmet';
      return `${line.quantity > 1 ? `${line.quantity} × ` : ''}${name} (${line.size})`;
    })
    .join(', ');
}

/** "Full Face · from ৳60/day" */
export function helmetSubtitle(helmet: Helmet): string {
  return `${HELMET_CATEGORY_LABEL[helmet.category]} · ${formatBDT(helmet.pricePerDay)}/day`;
}

export function cheapestHelmetPrice(helmets: readonly Helmet[]): number | null {
  return helmets.length ? Math.min(...helmets.map((helmet) => helmet.pricePerDay)) : null;
}
