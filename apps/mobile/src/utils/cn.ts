/** Joins class names, skipping falsy values: cn('p-4', isActive && 'bg-primary-600'). */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
