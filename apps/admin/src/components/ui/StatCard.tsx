import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
  /** Highlights cards that need staff attention (e.g. pending approvals). */
  attention?: boolean;
  href?: string;
}

export function StatCard({ label, value, icon: Icon, hint, attention, href }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-secondary">{label}</p>
        <span className={`inline-flex size-9 items-center justify-center rounded-full ${attention ? 'bg-brand-soft text-brand-text' : 'bg-raised text-ink-secondary'}`}>
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink tabular-nums">{value}</p>
      {hint ? <p className={`mt-1 text-xs ${attention ? 'font-semibold text-brand-text' : 'text-ink-muted'}`}>{hint}</p> : null}
    </>
  );
  const className = 'block rounded-[var(--radius-card)] border border-line bg-card p-5';
  return href ? (
    <Link href={href} className={`${className} transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-brand`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
