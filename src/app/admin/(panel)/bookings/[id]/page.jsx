'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, MessageCircle, Pencil, Printer } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHead, useCan } from '@/components/admin/shell';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/form';
import { ErrorState, LoadingRows } from '@/components/ui/state';
import { useApi } from '@/hooks/use-api';
import { api, applyErrors } from '@/lib/api';
import { METHODS, options } from '@/lib/constants';
import { dayInput, formatDate, formatDateTime, plural, taka, waLink } from '@/lib/format';
import { amount, optional, optionalEmail, phone, required } from '@/lib/schemas';

const ACTIONS = { confirmed: ['Confirm booking', 'default'], completed: ['Mark completed', 'default'], cancelled: ['Cancel booking', 'outline'] };
const NEXT = { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], cancelled: [], completed: [] };
export default function BookingPage() {
  const { id } = useParams();
  const can = useCan();
  const { data: b, error, reload } = useApi(`/admin/bookings/${id}`);
  const [changing, setChanging] = useState(null);
  const [note, setNote] = useState('');
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!b) return <Card><LoadingRows /></Card>;
  const desk = can('manager', 'staff');
  const finance = can('manager', 'accountant');
  async function run(action, message) {
    setBusy(true);
    try { await action(); toast.success(message); setChanging(null); setNote(''); reload(); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  const wa = `Hello ${b.contact.name}, this is about your booking ${b.code} for ${b.packageTitle} on ${formatDate(b.travelDate)}. Status: ${b.status}. Paid: ${taka(b.paidAmount)}. Due: ${taka(b.dueAmount)}.`;
  const rows = [['Travel date', formatDate(b.travelDate)], ['Travellers', `${plural(b.adults, 'adult')}, ${plural(b.children, 'child', 'children')}`], ['Preferred payment', METHODS[b.paymentMethod]], ['Booked from', b.source === 'website' ? 'Website' : 'Office'], ['Special request', b.specialRequest]].filter((r) => r[1]);
  const done = () => { setDialog(null); reload(); };
  return (
    <>
      <PageHead title={b.code} description={b.packageTitle}>
        <StatusBadge status={b.status} />
        <Button asChild variant="outline"><a href={`/api/admin/bookings/${b._id}/invoice`} target="_blank" rel="noreferrer"><Printer aria-hidden />Invoice</a></Button>
        <Button asChild variant="outline"><a href={waLink(b.contact.phone, wa)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />WhatsApp</a></Button>
        {desk && NEXT[b.status].filter((s) => s !== 'completed' || new Date(b.travelDate) <= new Date()).map((s) => <Button key={s} variant={ACTIONS[s][1]} onClick={() => setChanging(s)}>{ACTIONS[s][0]}</Button>)}
      </PageHead>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card><CardHeader title="Payments" action={finance && <div className="flex gap-2">{b.dueAmount > 0 && b.status !== 'cancelled' && <Button size="sm" onClick={() => setDialog('payment')}>Add payment</Button>}{b.paidAmount > 0 && <Button size="sm" variant="outline" onClick={() => setDialog('refund')}>Refund</Button>}</div>} />
          <dl className="grid grid-cols-3 px-5 py-4">{[['Total', b.totalAmount], ['Paid', b.paidAmount], ['Due', b.dueAmount]].map(([k, v]) => <div key={k}><dt className="text-sm text-muted-foreground">{k}</dt><dd className="font-display text-base font-bold sm:text-xl">{taka(v)}</dd></div>)}</dl>
          <ul className="divide-y border-t">{b.payments.map((p) => <li key={p._id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"><div><p className="font-medium">{p.kind === 'refund' && 'Refund: '}{taka(p.amount)} by {METHODS[p.method]}</p><p className="text-muted-foreground">{[formatDate(p.paidAt), p.transactionId, p.recordedBy?.name, p.note].filter(Boolean).join(', ')}</p></div>
            {p.status === 'pending' && finance ? <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={() => run(() => api.patch(`/admin/payments/${p._id}`, { status: 'verified' }), 'Payment verified')}>Verify</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => api.patch(`/admin/payments/${p._id}`, { status: 'rejected' }), 'Payment rejected')}>Reject</Button></div> : <StatusBadge payment status={p.status} />}</li>)}{!b.payments.length && <li className="px-5 py-4 text-muted-foreground">No payments yet</li>}</ul>
        </Card>
        <Card><CardHeader title="Customer" action={desk && <Button size="sm" variant="outline" onClick={() => setDialog('edit')}><Pencil aria-hidden />Edit</Button>} /><div className="space-y-1 p-5"><Link className="font-semibold text-primary hover:underline" href={`/admin/customers/${b.customer}`}>{b.contact.name}</Link><p>{b.contact.phone}</p><p>{b.contact.email}</p><p>{b.contact.address}</p>{b.internalNote && <p className="mt-3 rounded-md bg-muted p-3 text-sm whitespace-pre-line">{b.internalNote}</p>}</div></Card>
        <Card><CardHeader title="Trip" /><dl className="space-y-2 p-5">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr]"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>)}</dl></Card>
        <Card><CardHeader title="Documents" /><ul className="divide-y p-5 pt-2">{b.documents.map((d) => <li key={d._id} className="flex justify-between gap-3 py-2.5"><span>{d.label}<span className="block text-sm text-muted-foreground">{d.originalName}</span></span>{desk && <Button asChild variant="link" className="px-0"><a href={`/api/admin/bookings/${b._id}/documents/${d._id}`} target="_blank" rel="noreferrer"><FileText aria-hidden />Open</a></Button>}</li>)}{!b.documents.length && <li className="py-2 text-muted-foreground">Nothing uploaded{b.package?.requiredDocuments?.length ? `. Needed: ${b.package.requiredDocuments.join(', ')}` : ''}</li>}</ul></Card>
        <Card className="lg:col-span-2"><CardHeader title="History" /><ol className="space-y-3 p-5">{b.statusHistory.map((h, i) => <li key={i} className="flex flex-wrap items-center gap-3"><StatusBadge status={h.status} /><span className="text-sm text-muted-foreground">{formatDateTime(h.at)}{h.by && ` by ${h.by.name}`}</span>{h.note && <span>{h.note}</span>}</li>)}</ol></Card>
      </div>
      <ConfirmDialog open={Boolean(changing)} onOpenChange={() => setChanging(null)} title={changing ? `${ACTIONS[changing][0]}?` : ''} destructive={changing === 'cancelled'} action={changing ? ACTIONS[changing][0] : ''} loading={busy} onConfirm={() => run(() => api.patch(`/admin/bookings/${b._id}/status`, { status: changing, note }), 'Booking updated')} description={changing === 'cancelled' ? 'The seats go back on sale. This cannot be undone. Record any refund separately.' : 'The customer is emailed if they gave an address.'}><Field label="Note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} hint="Only staff can see this" /></ConfirmDialog>
      <Dialog open={dialog === 'payment' || dialog === 'refund'} onOpenChange={() => setDialog(null)} title={dialog === 'refund' ? 'Record a refund' : 'Add a payment'}><PaymentForm booking={b} kind={dialog} onDone={done} /></Dialog>
      <Dialog open={dialog === 'edit'} onOpenChange={() => setDialog(null)} title="Edit customer details"><ContactForm booking={b} onDone={done} /></Dialog>
    </>
  );
}
const paymentSchema = z.object({ amount, method: required('Method'), transactionId: optional, paidAt: required('Date'), note: optional });
function PaymentForm({ booking, kind, onDone }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(paymentSchema), defaultValues: { amount: kind === 'refund' ? booking.paidAmount : booking.dueAmount, method: booking.paymentMethod, paidAt: dayInput() } });
  async function submit(v) {
    try { await api.post(`/admin/bookings/${booking._id}/payments`, { ...v, kind, paidAt: v.paidAt === dayInput() ? undefined : `${v.paidAt}T12:00:00+06:00` }); toast.success(kind === 'refund' ? 'Refund recorded' : 'Payment added'); onDone(); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4"><Field required label="Amount" type="number" {...register('amount')} error={errors.amount} hint={kind === 'refund' ? `${taka(booking.paidAmount)} paid so far` : `${taka(booking.dueAmount)} due`} /><Field required as="select" label="Method" options={options(METHODS)} {...register('method')} error={errors.method} /><Field label="Transaction ID" {...register('transactionId')} error={errors.transactionId} /><Field required label="Date" type="date" max={dayInput()} {...register('paidAt')} error={errors.paidAt} /><Field label="Note" {...register('note')} error={errors.note} /><Button type="submit" className="w-full" loading={isSubmitting}>{kind === 'refund' ? 'Record refund' : 'Add payment'}</Button></form>;
}
const contactSchema = z.object({ name: required('Name', 2), phone, email: optionalEmail, address: optional, internalNote: optional });
function ContactForm({ booking, onDone }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(contactSchema), defaultValues: { ...booking.contact, internalNote: booking.internalNote } });
  async function submit({ internalNote = '', ...contact }) {
    try { await api.put(`/admin/bookings/${booking._id}`, { contact, internalNote }); toast.success('Details saved'); onDone(); } catch (err) { for (const [k, m] of Object.entries(err.details ?? {})) setError(k.replace('contact.', ''), { message: m }); toast.error(err.message); }
  }
  return <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4"><Field required label="Name" {...register('name')} error={errors.name} /><Field required label="Mobile number" {...register('phone')} error={errors.phone} hint="The customer uses this number to open their booking" /><Field label="Email" {...register('email')} error={errors.email} /><Field label="Address" {...register('address')} error={errors.address} /><Field as="textarea" label="Internal note" {...register('internalNote')} hint="Only staff can see this" /><Button type="submit" className="w-full" loading={isSubmitting}>Save details</Button></form>;
}
