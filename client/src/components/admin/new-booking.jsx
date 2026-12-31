'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { useApi } from '@/hooks/use-api';
import { api, applyErrors } from '@/lib/api';
import { METHODS, options } from '@/lib/constants';
import { formatDate, plural, taka } from '@/lib/format';
import { bookingSchema, required } from '@/lib/schemas';
const schema = z.object({ ...bookingSchema.shape, packageId: required('Tour') });
export function NewBooking() {
  const router = useRouter();
  const { data: packages } = useApi('/admin/packages?limit=100');
  const { register, handleSubmit, control, setValue, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { packageId: '', departureId: '', adults: 1, children: 0, paymentMethod: 'cash' } });
  const [packageId, adults, children] = useWatch({ control, name: ['packageId', 'adults', 'children'] });
  const pkg = packages?.find((p) => p._id === packageId);
  const dates = pkg?.departures.filter((d) => new Date(d.date) > new Date()) ?? [];
  async function submit(values) {
    try { const { data } = await api.post('/admin/bookings', values); toast.success(`Booking ${data.code} created`); router.push(`/admin/bookings/${data._id}`); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid grid-cols-2 gap-4">
      <Field required as="select" className="col-span-2" label="Tour" placeholder={packages ? 'Choose a tour' : 'Loading tours'} options={packages?.map((p) => ({ value: p._id, label: p.title }))} {...register('packageId', { onChange: () => setValue('departureId', '') })} error={errors.packageId} />
      <Field required as="select" className="col-span-2" label="Travel date" placeholder={pkg && !dates.length ? 'No upcoming dates' : 'Choose a date'} options={dates.map((d) => ({ value: d._id, disabled: !d.seatsLeft, label: `${formatDate(d.date)} (${plural(d.seatsLeft, 'seat')} left)` }))} {...register('departureId')} error={errors.departureId} />
      <Field required label="Adults" type="number" min={1} {...register('adults')} error={errors.adults} />
      <Field required label="Children" type="number" min={0} {...register('children')} error={errors.children} />
      <Field required label="Customer name" {...register('name')} error={errors.name} />
      <Field required label="Mobile number" type="tel" {...register('phone')} error={errors.phone} />
      <Field label="Email" type="email" className="col-span-2" {...register('email')} error={errors.email} />
      <Field label="Special request" className="col-span-2" {...register('specialRequest')} />
      <Field required as="select" className="col-span-2" label="Payment method" options={options(METHODS)} {...register('paymentMethod')} error={errors.paymentMethod} />
      {pkg && <p className="col-span-2 flex justify-between text-lg font-semibold"><span>Total</span>{taka((Number(adults) || 0) * pkg.price + (Number(children) || 0) * pkg.childPrice)}</p>}
      <Button type="submit" className="col-span-2" loading={isSubmitting}>Create booking</Button>
    </form>
  );
}
