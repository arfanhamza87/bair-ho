import { ChevronLeft, ChevronRight } from 'lucide-react';

import { formatCount } from '@/lib/format';
import type { Page } from '@/lib/table';

import { IconButton } from './Button';

export function Pagination<T>({ page, onChange, noun = 'results' }: { page: Page<T>; onChange: (page: number) => void; noun?: string }) {
  if (page.total === 0) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-ink-secondary">
      <p>
        <span className="font-semibold text-ink">{page.from}–{page.to}</span> of {formatCount(page.total)} {noun}
      </p>
      <div className="flex items-center gap-1">
        <IconButton icon={ChevronLeft} label="Previous page" disabled={page.page <= 1} onClick={() => onChange(page.page - 1)} />
        <span className="min-w-16 text-center tabular-nums" aria-live="polite">
          {page.page} / {page.pageCount}
        </span>
        <IconButton icon={ChevronRight} label="Next page" disabled={page.page >= page.pageCount} onClick={() => onChange(page.page + 1)} />
      </div>
    </nav>
  );
}
