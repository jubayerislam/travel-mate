'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox, Field } from '@/components/ui/form';
import { useApi } from '@/hooks/use-api';
import { api, applyErrors } from '@/lib/api';
import { CATEGORIES, options } from '@/lib/constants';
import { dayInput } from '@/lib/format';
import { amount, count, lines, optionalAmount, required } from '@/lib/schemas';
import { ImageInput } from './image-input';

const schema = z.object({
  title: required('Title'), destination: required('Destination'), category: required('Category'), summary: required('Summary'), description: required('Description'),
  days: count(1, 'Days'), nights: count(0, 'Nights'), price: amount, childPrice: count(0, 'Child price'), regularPrice: optionalAmount,
  images: z.array(z.string()).min(1, 'Add at least one image'),
  itinerary: z.array(z.object({ title: required('Title'), details: required('Details') })),
  departures: z.array(z.object({ id: z.string().optional(), date: required('Date'), seatsTotal: count(1, 'Seats'), guide: z.string().optional() })),
  includes: lines, excludes: lines, requiredDocuments: lines, featured: z.boolean(), published: z.boolean(),
});
const EMPTY = { days: 1, nights: 0, childPrice: 0, images: [], itinerary: [{ title: '', details: '' }], departures: [], featured: false, published: false };
const toForm = (p) => ({
  ...p, destination: p.destination?._id ?? '', regularPrice: p.regularPrice ?? '', includes: p.includes.join('\n'), excludes: p.excludes.join('\n'), requiredDocuments: p.requiredDocuments.join('\n'),
  departures: p.departures.map((d) => ({ id: d._id, date: dayInput(d.date), seatsTotal: d.seatsTotal, guide: d.guide ?? '' })),
});
const Section = ({ title, hint, children }) => <Card className="p-5"><h2 className="text-lg">{title}</h2>{hint && <p className="text-sm text-muted-foreground">{hint}</p>}<div className="mt-4 space-y-4">{children}</div></Card>;

export function PackageForm({ pkg }) {
  const router = useRouter();
  const { data: destinations } = useApi('/admin/destinations?limit=100');
  const { data: guides } = useApi('/admin/guides?limit=100');
  if (!destinations || !guides) return <Card className="p-8 text-muted-foreground" role="status">Loading form</Card>;
  return <Inner {...{ pkg, router, destinations, guides }} />;
}
function Inner({ pkg, router, destinations, guides }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: pkg ? toForm(pkg) : EMPTY });
  const days = useFieldArray({ control, name: 'itinerary' });
  const dates = useFieldArray({ control, name: 'departures', keyName: 'key' });
  async function submit(values) {
    const departures = values.departures.map(({ id, date, ...d }) => {
      const old = pkg?.departures.find((x) => x._id === id);
      // Keep the exact original time when the day was not touched. New dates leave at 7am in Dhaka.
      return { ...d, _id: id, date: old && dayInput(old.date) === date ? old.date : `${date}T07:00:00+06:00` };
    });
    try { await (pkg ? api.put(`/admin/packages/${pkg._id}`, { ...values, departures }) : api.post('/admin/packages', { ...values, departures })); toast.success('Package saved'); router.push('/admin/packages'); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <form onSubmit={handleSubmit(submit, () => toast.error('Please check the marked fields'))} noValidate className="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
      <div className="space-y-5">
        <Section title="Details">
          <Field required label="Title" {...register('title')} error={errors.title} />
          <div className="grid gap-4 sm:grid-cols-2"><Field required as="select" label="Destination" placeholder="Choose" options={destinations.map((d) => ({ value: d._id, label: d.name }))} {...register('destination')} error={errors.destination} /><Field required as="select" label="Category" placeholder="Choose" options={options(CATEGORIES)} {...register('category')} error={errors.category} /></div>
          <Field required label="Short summary" {...register('summary')} error={errors.summary} hint="One line, shown on tour cards" />
          <Field required as="textarea" rows={5} label="Description" {...register('description')} error={errors.description} />
          <Controller name="images" control={control} render={({ field }) => <ImageInput multiple label="Images" value={field.value} onChange={field.onChange} error={errors.images} />} />
        </Section>
        <Section title="Itinerary">
          {days.fields.map((f, i) => <div key={f.id} className="flex gap-3 border-b pb-4"><p className="w-12 pt-8 font-semibold">Day {i + 1}</p><div className="flex-1 space-y-3"><Field required label="Title" {...register(`itinerary.${i}.title`)} error={errors.itinerary?.[i]?.title} /><Field required as="textarea" rows={2} label="Details" {...register(`itinerary.${i}.details`)} error={errors.itinerary?.[i]?.details} /></div><Button variant="ghost" size="icon" className="mt-6" aria-label={`Remove day ${i + 1}`} onClick={() => days.remove(i)}><Trash2 /></Button></div>)}
          <Button variant="outline" onClick={() => days.append({ title: '', details: '' })}><Plus aria-hidden />Add day</Button>
        </Section>
        <Section title="What is covered" hint="Write one item per line.">
          <div className="grid gap-4 sm:grid-cols-2"><Field as="textarea" rows={5} label="Included" {...register('includes')} error={errors.includes} /><Field as="textarea" rows={5} label="Not included" {...register('excludes')} error={errors.excludes} /></div>
          <Field as="textarea" label="Documents customers must upload" {...register('requiredDocuments')} error={errors.requiredDocuments} />
        </Section>
      </div>
      <div className="space-y-5 xl:sticky xl:top-20">
        <Section title="Price and length"><div className="grid grid-cols-2 gap-4">
          <Field required label="Adult price" type="number" {...register('price')} error={errors.price} /><Field required label="Child price" type="number" {...register('childPrice')} error={errors.childPrice} />
          <Field className="col-span-2" label="Regular price" type="number" {...register('regularPrice')} error={errors.regularPrice} hint="Shown crossed out when it is higher" />
          <Field required label="Days" type="number" {...register('days')} error={errors.days} /><Field required label="Nights" type="number" {...register('nights')} error={errors.nights} /></div></Section>
        <Section title="Tour dates">
          {dates.fields.map((f, i) => <div key={f.key} className="grid grid-cols-[1fr_5rem_2.5rem] gap-2 border-b pb-4"><Field required label="Date" type="date" {...register(`departures.${i}.date`)} error={errors.departures?.[i]?.date} /><Field required label="Seats" type="number" {...register(`departures.${i}.seatsTotal`)} error={errors.departures?.[i]?.seatsTotal} /><Button variant="ghost" size="icon" className="mt-6.5" aria-label={`Remove date ${i + 1}`} onClick={() => dates.remove(i)}><Trash2 /></Button><Field as="select" className="col-span-2" label="Guide" placeholder="Not assigned" options={guides.filter((g) => g.active || g._id === f.guide).map((g) => ({ value: g._id, label: g.name }))} {...register(`departures.${i}.guide`)} /></div>)}
          <Button variant="outline" onClick={() => dates.append({ date: '', seatsTotal: 20, guide: '' })}><Plus aria-hidden />Add date</Button>
        </Section>
        <Card className="p-5"><Checkbox label="Show on the website" {...register('published')} /><Checkbox label="Feature on the homepage" {...register('featured')} /><Button type="submit" size="lg" className="mt-3 w-full" loading={isSubmitting}>Save package</Button></Card>
      </div>
    </form>
  );
}
