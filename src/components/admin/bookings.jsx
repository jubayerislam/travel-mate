'use client';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Checkbox, Select } from '@/components/ui/form';
import { useApi, useDebounced } from '@/hooks/use-api';
import { query } from '@/lib/api';
import { BOOKING_STATUS, options } from '@/lib/constants';
import { formatDate, taka } from '@/lib/format';
import { DataTable } from './data-table';
import { NewBooking } from './new-booking';
import { PageHead, useCan } from './shell';
const columns = [
  { label: 'Booking', cell: (b) => <><Link className="font-semibold text-primary hover:underline" href={`/admin/bookings/${b._id}`}>{b.code}</Link><span className="block text-muted-foreground">{formatDate(b.createdAt)}</span></> },
  { label: 'Customer', cell: (b) => <>{b.contact.name}<span className="block text-muted-foreground">{b.contact.phone}</span></> },
  { label: 'Tour', cell: (b) => <>{b.packageTitle}<span className="block text-muted-foreground">{formatDate(b.travelDate)}, {b.travelers} people</span></> },
  { label: 'Status', cell: (b) => <StatusBadge status={b.status} /> },
  { label: 'Total', right: true, cell: (b) => taka(b.totalAmount) },
  { label: 'Due', right: true, cell: (b) => (b.status === 'cancelled' ? '–' : b.dueAmount ? <span className="font-semibold">{taka(b.dueAmount)}</span> : 'Paid') },
];
export function Bookings({ initialDue, initialNew }) {
  const can = useCan();
  const [filter, setFilter] = useState({ status: '', due: initialDue, page: 1 });
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(initialNew);
  const q = useDebounced(search);
  const result = useApi(`/admin/bookings${query({ ...filter, q })}`);
  const update = (patch) => setFilter((f) => ({ ...f, page: 1, ...patch }));
  return (
    <>
      <PageHead title="Bookings">{can('manager', 'staff') && <Button onClick={() => setAdding(true)}><Plus aria-hidden />New booking</Button>}</PageHead>
      <DataTable result={result} columns={columns} search={search} onSearch={(v) => { setSearch(v); update({}); }} page={filter.page} onPage={(page) => update({ page })} empty="No bookings found" filters={<><Select aria-label="Status" className="w-auto" placeholder="All statuses" options={options(BOOKING_STATUS)} value={filter.status} onChange={(e) => update({ status: e.target.value })} /><Checkbox label="Has a due balance" checked={filter.due} onChange={(e) => update({ due: e.target.checked })} /></>} />
      {can('manager', 'staff') && <Dialog open={adding} onOpenChange={setAdding} title="New booking" description="For customers who call or visit the office."><NewBooking /></Dialog>}
    </>
  );
}
