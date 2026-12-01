'use client';

import { LISTING_RULES } from '@bairho/shared';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { FilterSelect, SearchInput, SelectField, TextField, Toolbar } from '@/components/ui/Fields';
import { FormFooter } from '@/components/ui/FormFooter';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { isDuplicateName, uniqueSlug } from '@/features/catalog/slug';
import { useAdmin } from '@/lib/store';
import { matchesQuery, paginate } from '@/lib/table';
import type { BikeModel } from '@/lib/types';

export default function ModelsPage() {
  const { state, dispatch, lookups } = useAdmin();
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('all');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ item: BikeModel | null } | null>(null);
  const [deleting, setDeleting] = useState<BikeModel | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const listingCount = (modelId: string) => state.listings.filter((listing) => listing.modelId === modelId).length;

  const filtered = useMemo(
    () =>
      state.models
        .filter((m) => brand === 'all' || m.brandId === brand)
        .filter((m) => category === 'all' || m.categoryId === category)
        .filter((m) => matchesQuery(query, [lookups.modelName(m.id), String(m.engineCc)]))
        .sort((a, b) => lookups.modelName(a.id).localeCompare(lookups.modelName(b.id))),
    [state.models, brand, category, query, lookups],
  );
  const current = paginate(filtered, page);

  return (
    <>
      <PageHeader
        title="Bike Models"
        description="Models owners pick from. Bikes not in this list can be listed as “Other” and checked by staff."
        actions={<Button icon={Plus} onClick={() => setEditing({ item: null })} disabled={!state.brands.length || !state.categories.length}>Add model</Button>}
      />
      <Card>
        <Toolbar>
          <SearchInput label="Search models" value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Model name or cc" />
          <FilterSelect label="Brand" value={brand} onChange={(v) => { setBrand(v); setPage(1); }} options={[{ value: 'all', label: 'All brands' }, ...state.brands.map((b) => ({ value: b.id, label: b.name }))]} />
          <FilterSelect label="Category" value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[{ value: 'all', label: 'All categories' }, ...state.categories.map((c) => ({ value: c.id, label: c.label }))]} />
        </Toolbar>
        <DataTable<BikeModel>
          caption="Bike models"
          rows={current.rows}
          rowKey={(m) => m.id}
          emptyTitle="No matching models"
          columns={[
            { key: 'name', header: 'Model', cell: (m) => <span className="font-semibold">{m.name}</span> },
            { key: 'brand', header: 'Brand', cell: (m) => lookups.brands.get(m.brandId)?.name ?? '—' },
            { key: 'category', header: 'Category', cell: (m) => lookups.categories.get(m.categoryId)?.label ?? '—', hideOnMobile: true },
            { key: 'cc', header: 'Engine', align: 'right', cell: (m) => <span className="tabular-nums">{m.engineCc} cc</span>, hideOnMobile: true },
            { key: 'listings', header: 'Listings', align: 'right', cell: (m) => <span className="tabular-nums">{listingCount(m.id)}</span>, hideOnMobile: true },
            {
              key: 'actions',
              header: 'Actions',
              align: 'right',
              cell: (m) => (
                <div className="flex justify-end gap-1">
                  <IconButton icon={Pencil} label={`Edit ${m.name}`} onClick={() => setEditing({ item: m })} />
                  <IconButton
                    icon={Trash2}
                    label={`Delete ${m.name}`}
                    onClick={() => {
                      const used = listingCount(m.id);
                      if (used) setBlocked(`${lookups.modelName(m.id)} is used by ${used} listing${used === 1 ? '' : 's'}, so it can’t be deleted.`);
                      else setDeleting(m);
                    }}
                  />
                </div>
              ),
            },
          ]}
        />
        <Pagination page={current} onChange={setPage} noun="models" />
      </Card>

      {editing ? <ModelForm item={editing.item} onClose={() => setEditing(null)} onSave={(model) => dispatch({ type: 'model/save', model })} /> : null}
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting ? lookups.modelName(deleting.id) : ''}?`}
        message="Owners will no longer see this model when listing a bike."
        confirmLabel="Delete model"
        onConfirm={() => deleting && dispatch({ type: 'model/delete', id: deleting.id })}
        onClose={() => setDeleting(null)}
      />
      <Modal open={blocked !== null} title="Can’t delete" onClose={() => setBlocked(null)} footer={<Button onClick={() => setBlocked(null)}>OK</Button>}>
        <p className="text-sm text-ink-secondary">{blocked}</p>
      </Modal>
    </>
  );
}

function ModelForm({ item, onSave, onClose }: { item: BikeModel | null; onSave: (m: BikeModel) => void; onClose: () => void }) {
  const { state } = useAdmin();
  const [name, setName] = useState(item?.name ?? '');
  const [brandId, setBrandId] = useState(item?.brandId ?? state.brands[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? state.categories[0]?.id ?? '');
  const [cc, setCc] = useState(item ? String(item.engineCc) : '');
  const [errors, setErrors] = useState<{ name?: string; cc?: string }>({});

  const submit = () => {
    const value = name.trim();
    const engineCc = Number(cc);
    const next: typeof errors = {};
    if (value.length < 1) next.name = 'Enter the model name.';
    else if (isDuplicateName(state.models.filter((m) => m.brandId === brandId), value, (m) => m.name, item?.id)) next.name = 'This brand already has a model with this name.';
    if (!Number.isInteger(engineCc) || engineCc < LISTING_RULES.minEngineCc || engineCc > LISTING_RULES.maxEngineCc) {
      next.cc = `Enter a whole number from ${LISTING_RULES.minEngineCc} to ${LISTING_RULES.maxEngineCc}.`;
    }
    setErrors(next);
    if (next.name || next.cc) return;
    const brandName = state.brands.find((b) => b.id === brandId)?.name ?? '';
    onSave({ id: item?.id ?? uniqueSlug(`${brandName} ${value}`, new Set(state.models.map((m) => m.id))), name: value, brandId, categoryId, engineCc });
    onClose();
  };

  return (
    <Modal open title={item ? 'Edit model' : 'Add model'} onClose={onClose} onSubmit={submit} footer={<FormFooter onClose={onClose} />}>
      <SelectField label="Brand" value={brandId} onChange={(e) => setBrandId(e.target.value)} options={state.brands.map((b) => ({ value: b.id, label: b.name }))} />
      <TextField label="Model name" value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }} error={errors.name} placeholder="e.g. Apache RTR 160 4V" maxLength={60} />
      <SelectField label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} options={state.categories.map((c) => ({ value: c.id, label: c.label }))} />
      <TextField label="Engine (cc)" inputMode="numeric" value={cc} onChange={(e) => { setCc(e.target.value.replace(/[^0-9]/g, '')); setErrors((p) => ({ ...p, cc: undefined })); }} error={errors.cc} placeholder="e.g. 160" />
    </Modal>
  );
}
