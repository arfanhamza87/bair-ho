export type HelmetCategory = 'full_face' | 'modular' | 'open_face';
export type HelmetSize = 'S' | 'M' | 'L' | 'XL';

export const HELMET_SIZES: readonly HelmetSize[] = ['S', 'M', 'L', 'XL'];

export const HELMET_CATEGORY_LABEL: Record<HelmetCategory, string> = {
  full_face: 'Full Face',
  modular: 'Modular',
  open_face: 'Open Face',
};

/** A helmet model in BairHo's rental stock. */
export interface Helmet {
  id: string;
  name: string;
  category: HelmetCategory;
  /** Rental price per helmet per day, in taka. */
  pricePerDay: number;
  /** Units available per size. */
  stock: Record<HelmetSize, number>;
  description: string;
}

/** A chosen helmet line in a booking, e.g. 1 × Full Face Pro, size M. */
export interface HelmetSelection {
  helmetId: string;
  size: HelmetSize;
  quantity: number;
}
