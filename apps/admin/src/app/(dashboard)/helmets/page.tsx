'use client';

import { REQUIRED_HELMETS } from '@bairho/shared';
import { CircleAlert, HardHat, Package, Pencil, Plus, Users } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { SelectField, TextField } from '@/components/ui/Fields';
import { FormFooter } from '@/components/ui/FormFooter';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { uniqueSlug } from '@/features/catalog/slug';
import { formatBDT, humanize } from '@/lib/format';
import { useAdmin } from '@/lib/store';
import { HELMET_SIZES, type Helmet, type HelmetSize, type HelmetType } from '@/lib/types';

const totalStock = (helmet: Helmet) => HELMET_SIZES.reduce((sum, size) => sum + helmet.stock[size], 0);

export default function HelmetsPage() {
  const { state, dispatch } = useAdmin();
  const [editing, setEditing] = useState<{ item: Helmet | null } | null>(null);

  // Helmets out right now = the two helmets on every booking that is currently on rental.
  const inUseById = new Map<string, number>();
  for (const booking of state.bookings) {
    if (booking.status !== 'active') continue;
    for (const id of booking.helmetIds) inUseById.set(id, (inUseById.get(id) ?? 0) + 1);
  }
  const owned = state.helmets.reduce((sum, h) => sum + totalStock(h), 0);
  const inUse = [...inUseById.values()].reduce((sum, n) => sum + n, 0);
  const gaps = state.helmets.filter((h) => h.active && HELMET_SIZES.some((size) => h.stock[size] === 0)).length;

  return (
    <>
      <PageHeader
        title="Helmet Management"
        description={`BairHo supplies ${REQUIRED_HELMETS} helmets (rider + passenger) with every booking. Prices are per helmet per day.`}
        actions={<Button icon={Plus} onClick={() => setEditing({ item: null })}>Add helmet</Button>}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Helmets owned" value={String(owned)} icon={Package} hint={`${state.helmets.length} products`} />
        <StatCard label="Out with renters" value={String(inUse)} icon={Users} hint={`${Math.max(0, owned - inUse)} available now`} />
        <StatCard label="Size gaps" value={String(gaps)} icon={CircleAlert} hint="Products with a size at zero" attention={gaps > 0} />
      </div>

      <Card>
        <DataTable<Helmet>
          caption="Helmet inventory"
          rows={state.helmets}
          rowKey={(h) => h.id}
          emptyTitle="No helmets yet"
          columns={[
            {
              key: 'name',
              header: 'Helmet',
              cell: (h) => (
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-raised text-ink-secondary"><HardHat size={18} aria-hidden /></span>
                  <div>
                    <p className="font-semibold">{h.name}</p>
                    <p className="text-xs text-ink-secondary">{humanize(h.type)}</p>
                  </div>
                </div>
              ),
            },
            { key: 'price', header: 'Per day', align: 'right', cell: (h) => <span className="tabular-nums">{formatBDT(h.pricePerDay)}</span> },
            {
              key: 'sizes',
              header: 'Stock by size',
              cell: (h) => (
                <div className="flex gap-1.5">
                  {HELMET_SIZES.map((size) => (
                    <span
                      key={size}
                      title={`${size}: ${h.stock[size]}`}
                      className={`inline-flex min-w-11 justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${h.stock[size] === 0 ? 'bg-danger-soft text-danger' : 'bg-raised text-ink-secondary'}`}
                    >
                      {size} {h.stock[size]}
                    </span>
                  ))}
                </div>
              ),
            },
            { key: 'total', header: 'Total', align: 'right', cell: (h) => <span className="tabular-nums">{totalStock(h)}</span>, hideOnMobile: true },
            { key: 'inUse', header: 'In use', align: 'right', cell: (h) => <span className="tabular-nums">{inUseById.get(h.id) ?? 0}</span>, hideOnMobile: true },
            { key: 'status', header: 'In app', cell: (h) => (h.active ? <Badge tone="success">Offered</Badge> : <Badge>Hidden</Badge>), hideOnMobile: true },
            { key: 'actions', header: 'Actions', align: 'right', cell: (h) => <IconButton icon={Pencil} label={`Edit ${h.name}`} onClick={() => setEditing({ item: h })} /> },
          ]}
        />
      </Card>

      {editing ? (
        <HelmetForm item={editing.item} existingIds={new Set(state.helmets.map((h) => h.id))} onClose={() => setEditing(null)} onSave={(helmet) => dispatch({ type: 'helmet/save', helmet })} />
      ) : null}
    </>
  );
}

const TYPES: { value: HelmetType; label: string }[] = [
  { value: 'full_face', label: 'Full face' },
  { value: 'modular', label: 'Modular' },
  { value: 'open_face', label: 'Open face' },
];

function HelmetForm({ item, existingIds, onSave, onClose }: { item: Helmet | null; existingIds: Set<string>; onSave: (h: Helmet) => void; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [type, setType] = useState<HelmetType>(item?.type ?? 'full_face');
  const [price, setPrice] = useState(item ? String(item.pricePerDay) : '');
  const [stock, setStock] = useState<Record<HelmetSize, string>>(() => {
    const entries = HELMET_SIZES.map((size) => [size, String(item?.stock[size] ?? 0)]);
    return Object.fromEntries(entries) as Record<HelmetSize, string>;
  });
  const [active, setActive] = useState(item?.active ?? true);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});

  const submit = () => {
    const pricePerDay = Number(price);
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Enter a product name.';
    if (!Number.isInteger(pricePerDay) || pricePerDay < 1 || pricePerDay > 1000) next.price = 'Enter a whole taka amount from 1 to 1,000.';
    setErrors(next);
    if (next.name || next.price) return;
    const counts = Object.fromEntries(HELMET_SIZES.map((size) => [size, Math.max(0, Number(stock[size]) || 0)])) as Record<HelmetSize, number>;
    onSave({ id: item?.id ?? `hm-${uniqueSlug(name, existingIds)}`, name: name.trim(), type, pricePerDay, stock: counts, active });
    onClose();
  };

  return (
    <Modal open title={item ? `Edit ${item.name}` : 'Add helmet'} description="Price and stock changes apply to new bookings." onClose={onClose} onSubmit={submit} footer={<FormFooter onClose={onClose} />}>
      <TextField label="Product name" value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }} error={errors.name} maxLength={40} />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Type" value={type} onChange={(e) => setType(e.target.value as HelmetType)} options={TYPES} />
        <TextField label="Price per day (৳)" inputMode="numeric" value={price} onChange={(e) => { setPrice(e.target.value.replace(/[^0-9]/g, '')); setErrors((p) => ({ ...p, price: undefined })); }} error={errors.price} />
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-ink">Stock by size</legend>
        <div className="grid grid-cols-4 gap-2">
          {HELMET_SIZES.map((size) => (
            <TextField key={size} label={size} inputMode="numeric" value={stock[size]} onChange={(e) => setStock((prev) => ({ ...prev, [size]: e.target.value.replace(/[^0-9]/g, '').slice(0, 3) }))} />
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-brand" />
        Offer this helmet in the app
      </label>
    </Modal>
  );
}
