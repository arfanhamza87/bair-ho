import { describe, expect, it } from 'vitest';

import { isDuplicateName, uniqueSlug } from '@/features/catalog/slug';

describe('uniqueSlug', () => {
  it('turns names into ids and avoids taken ones', () => {
    expect(uniqueSlug('Royal Enfield', new Set())).toBe('royal-enfield');
    expect(uniqueSlug('TVS', new Set(['tvs', 'tvs-2']))).toBe('tvs-3');
    expect(uniqueSlug('!!!', new Set())).toBe('item');
  });
});

describe('isDuplicateName', () => {
  const items = [{ id: 'a', name: 'Yamaha' }, { id: 'b', name: 'Honda' }];
  it('ignores case and the item being edited', () => {
    expect(isDuplicateName(items, ' yamaha ', (i) => i.name)).toBe(true);
    expect(isDuplicateName(items, 'Yamaha', (i) => i.name, 'a')).toBe(false);
  });
});
