'use client';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/admin/data-table';
import { PageHead } from '@/components/admin/shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { useApi, useDebounced } from '@/hooks/use-api';
import { api, query } from '@/lib/api';
export default function Reviews() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const result = useApi(`/admin/reviews${query({ q: useDebounced(search), page })}`);
  async function run(fn, message) { setBusy(true); try { await fn(); toast.success(message); setDeleting(null); result.reload(); } catch (err) { toast.error(err.message); } finally { setBusy(false); } }
  const columns = [
    { label: 'Review', cell: (r) => <div className="min-w-64"><p className="font-semibold">{r.name}, {r.rating} of 5</p><p>{r.comment}</p></div> },
    { label: 'Tour', cell: (r) => r.package?.title }, { label: 'Status', cell: (r) => <Badge tone={r.approved ? 'success' : 'warning'}>{r.approved ? 'On website' : 'Hidden'}</Badge> },
    { label: 'Actions', hideLabel: true, right: true, cell: (r) => <><Button size="sm" variant={r.approved ? 'ghost' : 'default'} disabled={busy} onClick={() => run(() => api.patch(`/admin/reviews/${r._id}`, { approved: !r.approved }), r.approved ? 'Review hidden' : 'Review approved')}>{r.approved ? 'Hide' : 'Approve'}</Button><Button variant="ghost" size="icon" aria-label={`Delete review by ${r.name}`} onClick={() => setDeleting(r)}><Trash2 /></Button></> },
  ];
  return <><PageHead title="Reviews" description="Reviews appear on the website after you approve them." /><DataTable result={result} columns={columns} search={search} onSearch={(v) => { setSearch(v); setPage(1); }} page={page} onPage={setPage} empty="No reviews yet" /><ConfirmDialog open={Boolean(deleting)} onOpenChange={() => setDeleting(null)} title={`Delete the review by ${deleting?.name}?`} description="This cannot be undone." action="Delete review" loading={busy} onConfirm={() => run(() => api.delete(`/admin/reviews/${deleting._id}`), 'Review deleted')} /></>;
}
