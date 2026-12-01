'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';

import { formatBDT } from '@/lib/format';

export interface ChartSeries {
  key: string;
  label: string;
  /** A CSS colour token, e.g. var(--color-series-1). */
  color: string;
}

interface MoneyBarChartProps {
  data: Record<string, string | number>[];
  /** Field holding the x-axis label. */
  xKey: string;
  series: ChartSeries[];
  stacked?: boolean;
  height?: number;
  /** Describes the chart for screen readers; the table under each chart has the exact numbers. */
  label: string;
}

/** "৳12k" style axis ticks. */
function compactTaka(value: number): string {
  if (Math.abs(value) >= 100000) return `৳${(value / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (Math.abs(value) >= 1000) return `৳${Math.round(value / 1000)}k`;
  return `৳${value}`;
}

function ChartTooltip({ active, payload, label, series }: TooltipContentProps & { series: ChartSeries[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[var(--radius-control)] border border-line bg-card px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {series.map((s) => {
        const item = payload.find((entry) => entry.dataKey === s.key);
        if (!item) return null;
        return (
          <p key={s.key} className="flex items-center gap-2 text-ink-secondary">
            <span className="inline-block size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
            {s.label}
            <span className="ml-auto pl-4 font-semibold text-ink tabular-nums">{formatBDT(Number(item.value))}</span>
          </p>
        );
      })}
    </div>
  );
}

export function MoneyBarChart({ data, xKey, series, stacked = false, height = 260, label }: MoneyBarChartProps) {
  const lastIndex = series.length - 1;
  return (
    <div>
      {series.length > 1 ? (
        <ul className="mb-3 flex flex-wrap gap-4 text-xs text-ink-secondary" aria-label="Legend">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
              {s.label}
            </li>
          ))}
        </ul>
      ) : null}
      <div role="img" aria-label={label} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="28%" barGap={2}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-ink-muted)', fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={compactTaka} tick={{ fill: 'var(--color-ink-muted)', fontSize: 12 }} />
            <Tooltip cursor={{ fill: 'var(--color-raised)' }} content={(props) => <ChartTooltip {...props} series={series} />} />
            {series.map((s, index) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                fill={s.color}
                stackId={stacked ? 'stack' : undefined}
                maxBarSize={36}
                isAnimationActive={false}
                // Round only the top of the bar (the top segment when stacked); 2px surface gap between segments.
                radius={!stacked || index === lastIndex ? [4, 4, 0, 0] : 0}
                stroke="var(--color-card)"
                strokeWidth={stacked ? 2 : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
