'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/form';
import { useApi, useDebounced } from '@/hooks/use-api';
import { api, query } from '@/lib/api';
import { METHODS, options, PAYMENT_STATUS } from '@/lib/constants';
import { formatDate, taka } from '@/lib/format';
import { DataTable } from './data-table';
import { PageHead } from './shell';
export function Payments({ initialStatus }) {
  const [filter, setFilter] = useState({ status: initialStatus, method: '', page: 1 });
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(null);
  const result = useApi(`/admin/payments${query({ ...filter, q: useDebounced(search) })}`);
  const update = (patch) => setFilter((f) => ({ ...f, page: 1, ...patch }));
  async function settle(p, status) { setBusy(p._id); try { await api.patch(`/admin/payments/${p._id}`, { status }); toast.success(status === 'verified' ? `${taka(p.amount)} added to ${p.booking.code}` : 'Payment rejected'); result.reload(); } catch (err) { toast.error(err.message); } finally { setBusy(null); } }
  const columns = [
    { label: 'Date', cell: (p) => <span className="whitespace-nowrap">{formatDate(p.paidAt)}</span> },
    { label: 'Booking', cell: (p) => p.booking ? <><Link className="font-semibold text-primary hover:underline" href={`/admin/bookings/${p.booking._id}`}>{p.booking.code}</Link><span className="block text-muted-foreground">{p.booking.contact.name}</span></> : '–' },
    { label: 'Method', cell: (p) => <>{METHODS[p.method]}<span className="block text-muted-foreground">{p.transactionId}</span></> },
    { label: 'Status', cell: (p) => <StatusBadge payment status={p.status} /> },
    { label: 'Amount', right: true, cell: (p) => <span className="font-semibold">{p.kind === 'refund' && '−'}{taka(p.amount)}</span> },
    { label: 'Actions', hideLabel: true, right: true, cell: (p) => p.status === 'pending' && <div className="flex justify-end gap-2"><Button size="sm" disabled={busy === p._id} onClick={() => settle(p, 'verified')}>Verify</Button><Button size="sm" variant="outline" disabled={busy === p._id} onClick={() => settle(p, 'rejected')}>Reject</Button></div> },
  ];
  return <><PageHead title="Payments" description="Check the transaction ID in your bKash, Nagad or bank account before you verify." /><DataTable result={result} columns={columns} search={search} onSearch={(v) => { setSearch(v); update({}); }} page={filter.page} onPage={(page) => update({ page })} empty="No payments found" filters={<><Select aria-label="Status" className="w-auto" placeholder="All statuses" options={options(PAYMENT_STATUS)} value={filter.status} onChange={(e) => update({ status: e.target.value })} /><Select aria-label="Method" className="w-auto" placeholder="All methods" options={options(METHODS)} value={filter.method} onChange={(e) => update({ method: e.target.value })} /></>} /></>;
}
