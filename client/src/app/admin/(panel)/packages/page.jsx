'use client';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/admin/data-table';
import { PageHead, useCan } from '@/components/admin/shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Photo } from '@/components/ui/photo';
import { useApi, useDebounced } from '@/hooks/use-api';
import { api, query } from '@/lib/api';
import { formatDate, plural, taka } from '@/lib/format';
export default function Packages() {
  const editable = useCan()('manager');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const result = useApi(`/admin/packages${query({ q, page })}`);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  async function run(fn, message) { setBusy(true); try { await fn(); toast.success(message); setDeleting(null); result.reload(); } catch (err) { toast.error(err.message); } finally { setBusy(false); } }
  const columns = [
    { label: 'Package', cell: (p) => <div className="flex min-w-56 items-center gap-3"><div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-md bg-muted"><Photo src={p.images[0]} sizes="72px" /></div><div><p className="font-semibold">{p.title}</p><p className="text-muted-foreground">{p.destination?.name}, {plural(p.days, 'day')}</p></div></div> },
    { label: 'Next date', cell: (p) => { const d = p.departures.filter((x) => new Date(x.date) > new Date()).sort((a, b) => new Date(a.date) - new Date(b.date))[0]; return d ? <span className="whitespace-nowrap">{formatDate(d.date)}<span className="block text-muted-foreground">{d.seatsLeft} of {plural(d.seatsTotal, 'seat')} left</span></span> : 'None'; } },
    { label: 'Website', cell: (p) => <Badge tone={p.published ? 'success' : 'neutral'}>{p.published ? 'Published' : 'Hidden'}</Badge> },
    { label: 'Price', right: true, cell: (p) => taka(p.price) },
    ...(editable ? [{ label: 'Actions', hideLabel: true, right: true, cell: (p) => <><Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api.patch(`/admin/packages/${p._id}/published`, { published: !p.published }), p.published ? 'Package hidden' : 'Package published')}>{p.published ? 'Unpublish' : 'Publish'}</Button><Button asChild variant="ghost" size="icon"><Link href={`/admin/packages/${p._id}`} aria-label={`Edit ${p.title}`}><Pencil /></Link></Button><Button variant="ghost" size="icon" aria-label={`Delete ${p.title}`} onClick={() => setDeleting(p)}><Trash2 /></Button></> }] : []),
  ];
  return <><PageHead title="Packages">{editable && <Button asChild><Link href="/admin/packages/new"><Plus aria-hidden />Add package</Link></Button>}</PageHead><DataTable result={result} columns={columns} search={search} onSearch={(v) => { setSearch(v); setPage(1); }} page={page} onPage={setPage} empty="No packages yet" /><ConfirmDialog open={Boolean(deleting)} onOpenChange={() => setDeleting(null)} title={`Delete ${deleting?.title}?`} description="This cannot be undone. Packages with bookings can only be unpublished." action="Delete package" loading={busy} onConfirm={() => run(() => api.delete(`/admin/packages/${deleting._id}`), 'Package deleted')} /></>;
}
