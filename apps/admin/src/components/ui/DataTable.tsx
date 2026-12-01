'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { EmptyState } from './Card';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  /** Hide this column on phones and tablets (below 1024px) to keep the table readable. */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Makes each row open a detail page. Put a real <Link> in one cell too, for keyboard users. */
  rowHref?: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  caption: string;
}

export function DataTable<T>({ columns, rows, rowKey, rowHref, emptyTitle = 'Nothing here yet', emptyDescription, caption }: DataTableProps<T>) {
  const router = useRouter();
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  const cellClass = (column: Column<T>) =>
    `${column.align === 'right' ? 'text-right' : 'text-left'} ${column.hideOnMobile ? 'hidden lg:table-cell' : ''}`;

  return (
    <div className="overflow-x-auto">
      {/* Columns marked hideOnMobile drop on phones; on wider cards the table fits its container and scrolls only if it must. */}
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-raised/60">
            {columns.map((column) => (
              <th key={column.key} scope="col" className={`px-3 py-2.5 text-xs font-semibold sm:px-5 tracking-wide text-ink-muted uppercase ${cellClass(column)}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => {
            const href = rowHref?.(row);
            return (
              <tr
                key={rowKey(row)}
                onClick={href ? (event) => {
                  if ((event.target as HTMLElement).closest('a,button,input,select,textarea')) return;
                  router.push(href);
                } : undefined}
                className={href ? 'cursor-pointer transition-colors hover:bg-raised/60' : undefined}
              >
                {columns.map((column) => (
                  <td key={column.key} className={`px-3 py-3 align-middle text-ink sm:px-5 ${cellClass(column)}`}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
