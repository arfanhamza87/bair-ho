'use client';

export interface TabItem<V extends string> {
  value: V;
  label: string;
  count?: number;
}

/** Segmented tabs used to switch a table's subset (e.g. Pending / Approved / Rejected). */
export function Tabs<V extends string>({ items, value, onChange, label }: { items: TabItem<V>[]; value: V; onChange: (value: V) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line px-3">
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.value)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
              selected ? 'border-brand text-ink' : 'border-transparent text-ink-secondary hover:text-ink'
            }`}
          >
            {item.label}
            {item.count !== undefined ? (
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${selected ? 'bg-brand-soft text-brand-text' : 'bg-raised text-ink-muted'}`}>{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
