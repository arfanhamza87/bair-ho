/** "Royal Enfield" -> "royal-enfield"; adds -2, -3… when the id is already taken. */
export function uniqueSlug(text: string, taken: ReadonlySet<string>): string {
  const base =
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item';
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Case-insensitive duplicate-name check that ignores the item being edited. */
export function isDuplicateName<T extends { id: string }>(items: readonly T[], name: string, getName: (item: T) => string, editingId?: string): boolean {
  const target = name.trim().toLowerCase();
  return items.some((item) => item.id !== editingId && getName(item).trim().toLowerCase() === target);
}
