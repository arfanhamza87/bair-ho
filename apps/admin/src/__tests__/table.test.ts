import { describe, expect, it } from 'vitest';

import { matchesQuery, paginate } from '@/lib/table';

describe('paginate', () => {
  const rows = Array.from({ length: 23 }, (_, i) => i + 1);

  it('returns the requested page with 1-based from/to', () => {
    const page = paginate(rows, 2, 10);
    expect(page.rows).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(page).toMatchObject({ page: 2, pageCount: 3, total: 23, from: 11, to: 20 });
  });

  it('clamps out-of-range pages', () => {
    expect(paginate(rows, 99, 10)).toMatchObject({ page: 3, from: 21, to: 23 });
    expect(paginate(rows, 0, 10)).toMatchObject({ page: 1, from: 1 });
  });

  it('handles an empty list as one empty page', () => {
    expect(paginate([], 1)).toMatchObject({ rows: [], page: 1, pageCount: 1, total: 0, from: 0, to: 0 });
  });
});

describe('matchesQuery', () => {
  it('matches every word in any field, ignoring case', () => {
    expect(matchesQuery('yamaha banani', ['Yamaha R15 V4', 'Banani'])).toBe(true);
    expect(matchesQuery('yamaha uttara', ['Yamaha R15 V4', 'Banani'])).toBe(false);
  });

  it('treats an empty query as a match and skips missing fields', () => {
    expect(matchesQuery('  ', [null])).toBe(true);
    expect(matchesQuery('mail', [null, undefined, 'a@mail.com'])).toBe(true);
  });
});
