'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { Checkbox, Field } from '@/components/ui/form';
import { useApi, useDebounced } from '@/hooks/use-api';
import { api, applyErrors, query } from '@/lib/api';
import { DataTable } from './data-table';
import { ImageInput } from './image-input';
import { PageHead } from './shell';

// List, search, add, edit and delete for one simple record type.
// fields: [{ name, label, type, options, required, half, hint, createOnly }]
export function ResourceManager({ title, description, noun, endpoint, columns, fields, schema, defaults, toForm = (r) => r, canEdit = true, empty }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const result = useApi(`${endpoint}${query({ q, page })}`);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try { await api.delete(`${endpoint}/${deleting._id}`); toast.success(`${deleting.name ?? deleting.title} deleted`); setDeleting(null); result.reload(); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  const actions = { label: 'Actions', hideLabel: true, right: true, cell: (row) => <><Button variant="ghost" size="icon" aria-label={`Edit ${row.name ?? row.title}`} onClick={() => setEditing(row)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${row.name ?? row.title}`} onClick={() => setDeleting(row)}><Trash2 /></Button></> };
  return (
    <>
      <PageHead title={title} description={description}>{canEdit && <Button onClick={() => setEditing({})}><Plus aria-hidden />Add {noun}</Button>}</PageHead>
      <DataTable result={result} columns={canEdit ? [...columns, actions] : columns} search={search} onSearch={(v) => { setSearch(v); setPage(1); }} page={page} onPage={setPage} empty={empty ?? `No ${title.toLowerCase()} yet`} />
      <Dialog open={Boolean(editing)} onOpenChange={() => setEditing(null)} title={editing?._id ? `Edit ${noun}` : `Add ${noun}`}>
        {editing && <ResourceForm {...{ fields, schema, endpoint, noun }} record={editing._id ? editing : null} values={editing._id ? toForm(editing) : defaults} onDone={() => { setEditing(null); result.reload(); }} />}
      </Dialog>
      <ConfirmDialog open={Boolean(deleting)} onOpenChange={() => setDeleting(null)} title={`Delete ${deleting?.name ?? deleting?.title}?`} description="This cannot be undone." action={`Delete ${noun}`} onConfirm={remove} loading={busy} />
    </>
  );
}
function ResourceForm({ fields, schema, endpoint, noun, record, values, onDone }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(typeof schema === 'function' ? schema(record) : schema), defaultValues: values });
  async function submit(body) {
    // JSON drops undefined, so emptied fields are sent as "" and the API clears them.
    const payload = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, v ?? '']));
    try { await (record ? api.put(`${endpoint}/${record._id}`, payload) : api.post(endpoint, payload)); toast.success(`${noun[0].toUpperCase()}${noun.slice(1)} saved`); onDone(); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <div className="grid grid-cols-2 gap-4">
        {fields.map(({ name, type = 'text', half, label, ...f }) => {
          const span = half ? '' : 'col-span-2';
          if (type === 'checkbox') return <Checkbox key={name} label={label} className={span} {...register(name)} />;
          if (type === 'image') return <div key={name} className={span}><Controller name={name} control={control} render={({ field }) => <ImageInput label={label} value={field.value} onChange={field.onChange} error={errors[name]} />} /></div>;
          return <Field key={name} className={span} label={label} as={type} type={type} {...f} {...register(name)} error={errors[name]} />;
        })}
      </div>
      <Button type="submit" className="mt-6 w-full" loading={isSubmitting}>Save {noun}</Button>
    </form>
  );
}
