'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Download, FileCheck, MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/form';
import { api, applyErrors } from '@/lib/api';
import { METHODS } from '@/lib/constants';
import { formatDate, plural, taka, waLink } from '@/lib/format';
import { amount, lookupSchema, required } from '@/lib/schemas';

const NEXT = {
  pending: 'We are holding your seats. Pay the advance below so we can confirm your booking.',
  confirmed: 'Your seats are confirmed. Clear any balance before you travel.',
  completed: 'We hope you enjoyed the tour.',
  cancelled: 'This booking was cancelled. Contact us if that is unexpected.',
};
export function BookingStatus({ code = '', isNew, payment, agency, settings }) {
  const [booking, setBooking] = useState(null);
  const form = useForm({ resolver: zodResolver(lookupSchema), defaultValues: { code, phone: '' } });
  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = form;
  const find = useCallback(async (values) => {
    try { setBooking((await api.post('/public/bookings/lookup', values)).data); sessionStorage.setItem('booking-phone', values.phone); }
    catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }, [setError]);
  useEffect(() => {
    const phone = sessionStorage.getItem('booking-phone');
    if (!phone) return;
    setValue('phone', phone);
    if (code) find({ code, phone });
  }, [code, find, setValue]);

  return (
    <div className="wrap max-w-4xl py-10 sm:py-14">
      {payment && <p role="status" className={`mb-6 rounded-lg p-4 font-medium ${payment === 'success' ? 'bg-secondary text-success' : 'bg-[#fbe6e9] text-destructive'}`}>{payment === 'success' ? 'Your online payment was received.' : 'Your online payment was not completed. No payment was added to your booking.'}</p>}
      {!booking ? (
        <Card className="mx-auto max-w-md p-6">
          <h1 className="text-4xl">Find your booking</h1><p className="mt-1 mb-5 text-muted-foreground">Use the code we gave you and the mobile number you booked with.</p>
          <form onSubmit={handleSubmit(find)} noValidate className="space-y-4">
            <Field required label="Booking code" placeholder="TM-AB12CD34" autoCapitalize="characters" {...register('code')} error={errors.code} />
            <Field required label="Mobile number" type="tel" placeholder="01712345678" {...register('phone')} error={errors.phone} />
            <Button type="submit" className="w-full" loading={isSubmitting}>Find booking</Button>
          </form>
        </Card>
      ) : <Details {...{ booking, setBooking, isNew, agency, settings }} />}
    </div>
  );
}

function Details({ booking: b, setBooking, isNew, agency, settings }) {
  const auth = { code: b.code, phone: b.contact.phone };
  const active = b.status === 'pending' || b.status === 'confirmed';
  const [downloading, setDownloading] = useState(false);
  async function invoice() {
    setDownloading(true);
    try {
      const res = await fetch('/api/public/bookings/invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(auth) });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      Object.assign(document.createElement('a'), { href: url, download: `invoice-${b.code}.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch { toast.error('Could not download the invoice. Please try again'); } finally { setDownloading(false); }
  }
  return (
    <div className="space-y-6">
      {isNew && b.status === 'pending' && <div role="status"><h1 className="text-4xl sm:text-5xl">Request received</h1><p className="mt-1 text-lg text-muted-foreground">Save your booking code. You need it with your mobile number to open this page again.</p></div>}
      <div className="grid overflow-hidden rounded-lg bg-ink text-white md:grid-cols-[1fr_15rem]">
        <div className="p-6">
          <StatusBadge status={b.status} /><h2 className="mt-3 text-3xl sm:text-4xl">{b.packageTitle}</h2>
          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">{[['Travel date', formatDate(b.travelDate)], ['Travellers', `${plural(b.adults, 'adult')}${b.children ? `, ${plural(b.children, 'child', 'children')}` : ''}`], ['Booked by', b.contact.name]].map(([k, v]) => <div key={k}><dt className="text-sm text-white/75">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        </div>
        <div className="flex flex-col justify-center gap-1 border-t-2 border-dashed border-petal p-6 md:border-t-0 md:border-l-2"><p className="text-sm text-white/75">Booking code</p><p className="font-display text-3xl font-bold tracking-wide">{b.code}</p></div>
      </div>
      <p>{NEXT[b.status]}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" loading={downloading} onClick={invoice}><Download aria-hidden />Download invoice</Button>
        {agency.whatsapp && <Button asChild variant="outline"><a href={waLink(agency.whatsapp, `Hello, I have a question about booking ${b.code}.`)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Ask on WhatsApp</a></Button>}
      </div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card className="p-5"><h2 className="text-lg">Payments</h2>
          <dl className="mt-3 space-y-1.5">{[['Total', b.totalAmount], ['Paid', b.paidAmount], ['Due', b.dueAmount]].map(([k, v]) => <div key={k} className="flex justify-between last:border-t last:pt-2 last:font-semibold"><dt>{k}</dt><dd>{taka(v)}</dd></div>)}</dl>
          {b.payments.length > 0 && <ul className="mt-4 divide-y border-t text-sm">{b.payments.map((p) => <li key={p._id} className="flex items-center justify-between gap-2 py-2.5"><span>{p.kind === 'refund' && 'Refund: '}{taka(p.amount)} by {METHODS[p.method]}<span className="block text-muted-foreground">{formatDate(p.paidAt)}</span></span><StatusBadge payment status={p.status} /></li>)}</ul>}
        </Card>
        {active && b.dueAmount > 0 && <PayCard {...{ b, auth, setBooking, agency, settings }} />}
        {active && b.package?.requiredDocuments?.length > 0 && <DocumentsCard {...{ b, auth, setBooking }} />}
        {b.status === 'completed' && !b.reviewed && <ReviewCard {...{ auth, setBooking }} />}
      </div>
    </div>
  );
}

const paySchema = z.object({ amount, method: required('Payment method'), transactionId: required('Transaction ID', 4) });
function PayCard({ b, auth, setBooking, agency, settings }) {
  const manual = settings.enabledPaymentMethods.filter((m) => ['bank', 'bkash', 'nagad'].includes(m));
  const online = settings.enabledPaymentMethods.includes('online');
  const suggested = b.paidAmount ? b.dueAmount : Math.min(b.dueAmount, Math.ceil((b.totalAmount * settings.advancePercent) / 100));
  const { register, handleSubmit, setError, watch, reset, getValues, trigger, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(paySchema), defaultValues: { amount: suggested, method: manual.includes(b.paymentMethod) ? b.paymentMethod : manual[0] } });
  const [redirecting, setRedirecting] = useState(false);
  const method = watch('method');
  const target = { bkash: agency.bkashNumber && `Send money to bKash ${agency.bkashNumber}`, nagad: agency.nagadNumber && `Send money to Nagad ${agency.nagadNumber}`, bank: agency.bankDetails }[method];
  async function submit(values) {
    try { setBooking((await api.post('/public/bookings/payments', { ...auth, ...values })).data); reset({ ...values, transactionId: '' }); toast.success('Thank you. We will check your payment'); }
    catch (err) { applyErrors(err, setError); toast.error(err.status === 409 ? 'This transaction ID was already submitted' : err.message); }
  }
  async function payOnline() {
    if (!(await trigger('amount'))) return;
    setRedirecting(true);
    try { window.location.assign((await api.post('/public/bookings/checkout', { ...auth, amount: Number(getValues('amount')) })).data.url); }
    catch (err) { toast.error(err.message); setRedirecting(false); }
  }
  if (!manual.length && !online) return <Card className="p-5"><h2 className="text-lg">Pay at our office</h2><p className="mt-2">{agency.address}</p></Card>;
  return (
    <Card className="p-5"><h2 className="text-lg">Make a payment</h2>
      <form onSubmit={handleSubmit(submit)} noValidate className="mt-3 space-y-4">
        <Field required label="Amount" type="number" {...register('amount')} error={errors.amount} />
        {online && <Button className="w-full" variant="accent" loading={redirecting} onClick={payOnline}>Pay online</Button>}
        {manual.length > 0 && <>
          <Field required as="select" label={online ? 'Or send it yourself' : 'Payment method'} {...register('method')} error={errors.method} options={manual.map((m) => ({ value: m, label: METHODS[m] }))} />
          {target && <p className="rounded-md bg-secondary p-3 text-sm font-medium whitespace-pre-line">{target}</p>}
          <Field required label="Transaction ID" {...register('transactionId')} error={errors.transactionId} hint="From the SMS or receipt you get after sending" />
          <Button type="submit" className="w-full" loading={isSubmitting}>Submit payment details</Button>
        </>}
      </form>
    </Card>
  );
}
function DocumentsCard({ b, auth, setBooking }) {
  const [busy, setBusy] = useState(null);
  async function upload(label, file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Choose a file smaller than 5 MB');
    const body = new FormData();
    for (const [k, v] of Object.entries({ ...auth, label, file })) body.append(k, v);
    setBusy(label);
    try { setBooking((await api.post('/public/bookings/documents', body)).data); toast.success(`${label} uploaded`); } catch (err) { toast.error(err.message); } finally { setBusy(null); }
  }
  return (
    <Card className="p-5"><h2 className="text-lg">Documents</h2><p className="text-sm text-muted-foreground">JPG, PNG, WebP or PDF, up to 5 MB each. Only our staff can open them.</p>
      <ul className="mt-3 divide-y">{b.package.requiredDocuments.map((label) => {
        const n = b.documents.filter((d) => d.label === label).length;
        return <li key={label} className="flex items-center justify-between gap-3 py-3"><span>{label}{n > 0 && <span className="flex items-center gap-1 text-sm text-success"><FileCheck className="size-4" aria-hidden />{plural(n, 'file')} uploaded</span>}</span>
          <label className="relative cursor-pointer rounded-md border border-input px-3 py-2 text-sm font-semibold whitespace-nowrap hover:bg-muted focus-within:outline-2">{busy === label ? 'Uploading…' : n ? 'Add another' : 'Upload'}<input type="file" className="sr-only" aria-label={`Upload ${label}`} accept=".jpg,.jpeg,.png,.webp,.pdf" disabled={Boolean(busy)} onChange={(e) => { upload(label, e.target.files[0]); e.target.value = ''; }} /></label></li>;
      })}</ul>
    </Card>
  );
}
const reviewSchema = z.object({ rating: z.coerce.number().min(1, 'Choose a rating'), comment: required('Review', 10) });
function ReviewCard({ auth, setBooking }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 5 } });
  async function submit(values) {
    try { await api.post('/public/bookings/review', { ...auth, ...values }); setBooking((b) => ({ ...b, reviewed: true })); toast.success('Thank you. Your review appears after we approve it'); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <Card className="p-5"><h2 className="text-lg">How was the tour?</h2>
      <form onSubmit={handleSubmit(submit)} noValidate className="mt-3 space-y-4">
        <Field required as="select" label="Rating" {...register('rating')} error={errors.rating} options={['Excellent', 'Good', 'Average', 'Poor', 'Very poor'].map((l, i) => ({ value: 5 - i, label: `${5 - i} – ${l}` }))} />
        <Field required as="textarea" label="Your review" {...register('comment')} error={errors.comment} />
        <Button type="submit" loading={isSubmitting}>Submit review</Button>
      </form>
    </Card>
  );
}
