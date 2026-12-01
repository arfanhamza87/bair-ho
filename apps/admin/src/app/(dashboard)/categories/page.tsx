'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button, IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { TextField } from '@/components/ui/Fields';
import { FormFooter } from '@/components/ui/FormFooter';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { isDuplicateName, uniqueSlug } from '@/features/catalog/slug';
import { useAdmin } from '@/lib/store';
import type { Brand, Category } from '@/lib/types';

type Tab = 'categories' | 'brands';
type Editing = { kind: 'category'; item: Category | null } | { kind: 'brand'; item: Brand | null } | null;
type Deleting = { kind: 'category' | 'brand'; id: string; name: string } | null;

export default function CategoriesPage() {
  const { state, dispatch } = useAdmin();
  const [tab, setTab] = useState<Tab>('categories');
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Deleting>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const modelCount = (key: 'categoryId' | 'brandId', id: string) => state.models.filter((model) => model[key] === id).length;

  const askDelete = (kind: 'category' | 'brand', id: string, name: string) => {
    const used = modelCount(kind === 'category' ? 'categoryId' : 'brandId', id);
    if (used > 0) setBlocked(`${name} is used by ${used} bike model${used === 1 ? '' : 's'}. Move or delete those models first.`);
    else setDeleting({ kind, id, name });
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="Bike categories and brands that owners choose from when listing."
        actions={
          <Button icon={Plus} onClick={() => setEditing(tab === 'categories' ? { kind: 'category', item: null } : { kind: 'brand', item: null })}>
            {tab === 'categories' ? 'Add category' : 'Add brand'}
          </Button>
        }
      />
      <Card>
        <Tabs
          label="Catalogue section"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'categories', label: 'Categories', count: state.categories.length },
            { value: 'brands', label: 'Brands', count: state.brands.length },
          ]}
        />
        {tab === 'categories' ? (
          <DataTable<Category>
            caption="Categories"
            rows={state.categories}
            rowKey={(c) => c.id}
            emptyTitle="No categories yet"
            columns={[
              { key: 'label', header: 'Category', cell: (c) => <span className="font-semibold">{c.label}</span> },
              { key: 'description', header: 'Description', cell: (c) => <span className="text-ink-secondary">{c.description}</span>, hideOnMobile: true },
              { key: 'models', header: 'Models', align: 'right', cell: (c) => <span className="tabular-nums">{modelCount('categoryId', c.id)}</span> },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                cell: (c) => (
                  <div className="flex justify-end gap-1">
                    <IconButton icon={Pencil} label={`Edit ${c.label}`} onClick={() => setEditing({ kind: 'category', item: c })} />
                    <IconButton icon={Trash2} label={`Delete ${c.label}`} onClick={() => askDelete('category', c.id, c.label)} />
                  </div>
                ),
              },
            ]}
          />
        ) : (
          <DataTable<Brand>
            caption="Brands"
            rows={[...state.brands].sort((a, b) => a.name.localeCompare(b.name))}
            rowKey={(b) => b.id}
            emptyTitle="No brands yet"
            columns={[
              { key: 'name', header: 'Brand', cell: (b) => <span className="font-semibold">{b.name}</span> },
              { key: 'country', header: 'Country', cell: (b) => <span className="text-ink-secondary">{b.country}</span> },
              { key: 'models', header: 'Models', align: 'right', cell: (b) => <span className="tabular-nums">{modelCount('brandId', b.id)}</span> },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                cell: (b) => (
                  <div className="flex justify-end gap-1">
                    <IconButton icon={Pencil} label={`Edit ${b.name}`} onClick={() => setEditing({ kind: 'brand', item: b })} />
                    <IconButton icon={Trash2} label={`Delete ${b.name}`} onClick={() => askDelete('brand', b.id, b.name)} />
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      {editing?.kind === 'category' ? (
        <CategoryForm
          item={editing.item}
          onClose={() => setEditing(null)}
          onSave={(category) => dispatch({ type: 'category/save', category })}
          existing={state.categories}
        />
      ) : null}
      {editing?.kind === 'brand' ? (
        <BrandForm item={editing.item} onClose={() => setEditing(null)} onSave={(brand) => dispatch({ type: 'brand/save', brand })} existing={state.brands} />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? ''}?`}
        message="Owners will no longer see it when listing a bike."
        confirmLabel="Delete"
        onConfirm={() => {
          if (!deleting) return;
          dispatch(deleting.kind === 'category' ? { type: 'category/delete', id: deleting.id } : { type: 'brand/delete', id: deleting.id });
        }}
        onClose={() => setDeleting(null)}
      />
      <Modal open={blocked !== null} title="Can’t delete yet" onClose={() => setBlocked(null)} footer={<Button onClick={() => setBlocked(null)}>OK</Button>}>
        <p className="text-sm text-ink-secondary">{blocked}</p>
      </Modal>
    </>
  );
}

function CategoryForm({ item, existing, onSave, onClose }: { item: Category | null; existing: Category[]; onSave: (c: Category) => void; onClose: () => void }) {
  const [label, setLabel] = useState(item?.label ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [error, setError] = useState<string>();

  const submit = () => {
    const name = label.trim();
    if (name.length < 2) return setError('Enter a name (at least 2 characters).');
    if (isDuplicateName(existing, name, (c) => c.label, item?.id)) return setError('A category with this name already exists.');
    onSave({ id: item?.id ?? uniqueSlug(name, new Set(existing.map((c) => c.id))), label: name, description: description.trim() });
    onClose();
  };

  return (
    <Modal open title={item ? 'Edit category' : 'Add category'} onClose={onClose} onSubmit={submit} footer={<FormFooter onClose={onClose} />}>
      <TextField label="Name" value={label} onChange={(e) => { setLabel(e.target.value); setError(undefined); }} error={error} placeholder="e.g. Scooter" maxLength={40} />
      <TextField label="Short description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Shown under the category in the app" maxLength={80} />
    </Modal>
  );
}

function BrandForm({ item, existing, onSave, onClose }: { item: Brand | null; existing: Brand[]; onSave: (b: Brand) => void; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [country, setCountry] = useState(item?.country ?? '');
  const [error, setError] = useState<string>();

  const submit = () => {
    const value = name.trim();
    if (value.length < 2) return setError('Enter a brand name (at least 2 characters).');
    if (isDuplicateName(existing, value, (b) => b.name, item?.id)) return setError('This brand already exists.');
    onSave({ id: item?.id ?? uniqueSlug(value, new Set(existing.map((b) => b.id))), name: value, country: country.trim() || '—' });
    onClose();
  };

  return (
    <Modal open title={item ? 'Edit brand' : 'Add brand'} onClose={onClose} onSubmit={submit} footer={<FormFooter onClose={onClose} />}>
      <TextField label="Brand name" value={name} onChange={(e) => { setName(e.target.value); setError(undefined); }} error={error} placeholder="e.g. TVS" maxLength={40} />
      <TextField label="Country" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. India" maxLength={40} />
    </Modal>
  );
}
