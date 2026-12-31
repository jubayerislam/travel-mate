'use client';
import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ResetPassword } from '@/components/admin/reset-password';
import { PageHead, useCan } from '@/components/admin/shell';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Empty, ErrorState, LoadingRows } from '@/components/ui/state';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { useApi } from '@/hooks/use-api';
import { METHODS } from '@/lib/constants';
import { formatDate, taka, waLink } from '@/lib/format';
export default function Customer() {
  const can = useCan();
  const { data, error, reload } = useApi(`/admin/customers/${useParams().id}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Card><LoadingRows /></Card>;
  const { customer: c, bookings, payments, hasAccount } = data;
  const open = bookings.filter((b) => b.status !== 'cancelled');
  const facts = [['Phone', c.phone], ['Email', c.email], ['Address', c.address], ['Emergency contact', c.emergencyContact], ['Notes', c.notes], ['Website account', hasAccount ? 'Yes' : 'No'], ['Total paid', taka(bookings.reduce((s, b) => s + b.paidAmount, 0))], ['Total due', taka(open.reduce((s, b) => s + b.dueAmount, 0))]].filter((f) => f[1]);
  return (
    <><PageHead title={c.name}>{hasAccount && can('manager') && <ResetPassword customer={c} />}<Button asChild variant="outline"><a href={waLink(c.phone)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />WhatsApp</a></Button></PageHead>
      <Card className="mb-5 p-5"><dl className="grid gap-5 sm:grid-cols-3 lg:grid-cols-4">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-muted-foreground">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}</dl></Card>
      <Card className="mb-5"><CardHeader title="Bookings" />{bookings.length ? <Table className="mt-2"><thead><tr><Th>Booking</Th><Th>Tour</Th><Th>Travel date</Th><Th>Status</Th><Th right>Total</Th><Th right>Due</Th></tr></thead><tbody>{bookings.map((b) => <Tr key={b._id}><Td><Link className="font-medium text-primary hover:underline" href={`/admin/bookings/${b._id}`}>{b.code}</Link></Td><Td>{b.packageTitle}</Td><Td>{formatDate(b.travelDate)}</Td><Td><StatusBadge status={b.status} /></Td><Td right>{taka(b.totalAmount)}</Td><Td right>{b.status === 'cancelled' ? '–' : taka(b.dueAmount)}</Td></Tr>)}</tbody></Table> : <Empty title="No bookings yet" />}</Card>
      <Card><CardHeader title="Payments" />{payments.length ? <Table className="mt-2"><thead><tr><Th>Date</Th><Th>Booking</Th><Th>Method</Th><Th>Status</Th><Th right>Amount</Th></tr></thead><tbody>{payments.map((p) => <Tr key={p._id}><Td>{formatDate(p.paidAt)}</Td><Td>{p.booking?.code}</Td><Td>{METHODS[p.method]}</Td><Td><StatusBadge payment status={p.status} /></Td><Td right>{p.kind === 'refund' && '−'}{taka(p.amount)}</Td></Tr>)}</tbody></Table> : <Empty title="No payments yet" />}</Card></>
  );
}
