import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentType, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const base =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-brand-strong text-white hover:bg-brand-pressed',
  secondary: 'border border-line-strong bg-card text-ink hover:bg-raised',
  ghost: 'text-ink-secondary hover:bg-raised hover:text-ink',
  danger: 'bg-danger text-white hover:opacity-90',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
};

type IconType = ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: IconType;
  children?: ReactNode;
  className?: string;
}

export function buttonClass({ variant = 'primary', size = 'md', className = '' }: Pick<CommonProps, 'variant' | 'size' | 'className'>) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

export function Button({ variant, size, icon: Icon, children, className, type = 'button', ...rest }: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass({ variant, size, className })} {...rest}>
      {Icon ? <Icon size={size === 'sm' ? 14 : 16} aria-hidden /> : null}
      {children}
    </button>
  );
}

export function LinkButton({ href, variant, size, icon: Icon, children, className }: CommonProps & { href: string }) {
  return (
    <Link href={href} className={buttonClass({ variant, size, className })}>
      {Icon ? <Icon size={size === 'sm' ? 14 : 16} aria-hidden /> : null}
      {children}
    </Link>
  );
}

/** Square icon-only button; `label` is read by screen readers and shown as a tooltip. */
export function IconButton({ icon: Icon, label, className = '', ...rest }: { icon: IconType; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-8 items-center justify-center rounded-[var(--radius-control)] text-ink-secondary transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-40 ${className}`}
      {...rest}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
}
