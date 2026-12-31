'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Stepper } from '@/components/ui/form';
import { api, applyErrors } from '@/lib/api';
import { METHODS } from '@/lib/constants';
import { formatDate, plural, taka } from '@/lib/format';
import { bookingSchema } from '@/lib/schemas';

const choice = 'cursor-pointer rounded-md border border-input transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-disabled:cursor-not-allowed has-disabled:opacity-50';
export function BookingForm({ pkg, settings, account, startAdults = 2, startChildren = 0 }) {
  const router = useRouter();
  const open = pkg.departures.filter((d) => d.seatsLeft > 0);
  const { register, handleSubmit, control, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: account?.name ?? '', phone: account?.phone ?? '', email: account?.email ?? '', departureId: open[0]?._id ?? '', adults: startAdults, children: startChildren, paymentMethod: settings.enabledPaymentMethods[0] },
  });
  const [adults, children] = useWatch({ control, name: ['adults', 'children'] });
  const total = Math.max(0, Number(adults) || 0) * pkg.price + Math.max(0, Number(children) || 0) * pkg.childPrice;
  const step = (name) => (v) => setValue(name, v, { shouldDirty: true, shouldValidate: true });

  async function submit(values) {
    try {
      const { data } = await api.post('/public/bookings', { ...values, packageId: pkg._id });
      sessionStorage.setItem('booking-phone', data.phone);
      router.push(`/booking-status?code=${data.code}&new=1`);
    } catch (err) {
      applyErrors(err, setError);
      toast.error(err.message);
      if (err.status === 409) router.refresh();
    }
  }
  if (!open.length) return <p>There are no open dates for this tour right now. Contact us and we will tell you when new dates are added.</p>;
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <fieldset><legend className="text-sm font-semibold">Travel date</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">{pkg.departures.map((d) => (
          <label key={d._id} className={`${choice} px-1 py-2.5 text-center leading-tight`}>
            <input type="radio" value={d._id} disabled={!d.seatsLeft} className="sr-only" {...register('departureId')} />
            <span className="block text-sm">{formatDate(d.date, { weekday: 'short' })}</span>
            <span className="block text-xl font-bold">{formatDate(d.date, { day: 'numeric', month: 'short' })}</span>
            <span className="block text-sm">{d.seatsLeft ? `${plural(d.seatsLeft, 'seat')} left` : 'Full'}</span>
          </label>))}</div>
        {errors.departureId && <p className="mt-1.5 text-sm text-destructive">{errors.departureId.message}</p>}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Stepper label="Adults" note={`${taka(pkg.price)} each`} min={1} value={adults} onStep={step('adults')} error={errors.adults} {...register('adults')} />
        <Stepper label="Children" note={`${taka(pkg.childPrice)} each`} value={children} onStep={step('children')} error={errors.children} {...register('children')} />
      </div>
      {!account && <p className="rounded-md bg-muted p-3">Have an account? <Link href={`/login?next=${encodeURIComponent(`/packages/${pkg.slug}`)}`} className="font-semibold text-accent hover:underline">Sign in</Link> to keep this trip in it. You can also book without one.</p>}
      <Field required label="Your name" autoComplete="name" {...register('name')} error={errors.name} />
      <Field required label="Mobile number" type="tel" autoComplete="tel" placeholder="01712345678" {...register('phone')} error={errors.phone} />
      <Field label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email} hint="For your booking confirmation" />
      <Field label="Address" autoComplete="street-address" {...register('address')} error={errors.address} />
      <Field label="Special request" as="textarea" rows={2} {...register('specialRequest')} error={errors.specialRequest} />
      <fieldset><legend className="text-sm font-semibold">How will you pay?</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">{settings.enabledPaymentMethods.map((m) => <label key={m} className={`${choice} px-3 py-2.5 text-center font-semibold`}><input type="radio" value={m} className="sr-only" {...register('paymentMethod')} />{METHODS[m]}</label>)}</div>
        {errors.paymentMethod && <p className="mt-1.5 text-sm text-destructive">{errors.paymentMethod.message}</p>}
      </fieldset>
      <div className="stitch-x text-accent" aria-hidden />
      <dl aria-live="polite">
        <div className="flex items-end justify-between"><dt className="text-lg font-semibold">Total</dt><dd className="text-4xl leading-none font-bold tabular-nums" style={{ fontStretch: '88%' }}>{taka(total)}</dd></div>
        <div className="mt-2 flex justify-between text-muted-foreground"><dt>Advance to confirm ({settings.advancePercent}%)</dt><dd className="tabular-nums">{taka(Math.ceil((total * settings.advancePercent) / 100))}</dd></div>
      </dl>
      <Button type="submit" size="lg" variant="accent" className="w-full" loading={isSubmitting}>Request booking</Button>
      <p className="text-center text-muted-foreground">You pay nothing now. We hold your seats and contact you to confirm.</p>
    </form>
  );
}
