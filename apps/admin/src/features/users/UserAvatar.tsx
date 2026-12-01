import { initials } from '@/lib/format';

export function UserAvatar({ name, size = 'md' }: { name: string; size?: 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-text ${size === 'lg' ? 'size-14 text-lg' : 'size-9 text-xs'}`}
    >
      {initials(name)}
    </span>
  );
}
