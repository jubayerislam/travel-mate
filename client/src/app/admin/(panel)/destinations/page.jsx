'use client';
import { z } from 'zod';
import { ResourceManager } from '@/components/admin/resource-manager';
import { useCan } from '@/components/admin/shell';
import { Photo } from '@/components/ui/photo';
import { required } from '@/lib/schemas';
const schema = z.object({ name: required('Name'), country: required('Country'), summary: required('Summary'), image: z.string({ error: 'Add an image' }).min(1, 'Add an image'), popular: z.boolean() });
const fields = [{ name: 'name', label: 'Name', required: true, half: true }, { name: 'country', label: 'Country', required: true, half: true }, { name: 'summary', label: 'Summary', type: 'textarea', required: true }, { name: 'image', label: 'Image', type: 'image' }, { name: 'popular', label: 'Show on the homepage', type: 'checkbox' }];
const columns = [{ label: 'Destination', cell: (d) => <div className="flex min-w-48 items-center gap-3"><div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-md bg-muted"><Photo src={d.image} sizes="72px" /></div><span className="font-semibold">{d.name}</span></div> }, { label: 'Country', cell: (d) => d.country }, { label: 'Summary', cell: (d) => <span className="block min-w-48">{d.summary}</span> }, { label: 'Homepage', cell: (d) => (d.popular ? 'Yes' : 'No') }];
export default function Destinations() { return <ResourceManager title="Destinations" noun="destination" endpoint="/admin/destinations" {...{ schema, fields, columns }} defaults={{ country: 'Bangladesh', popular: false }} canEdit={useCan()('manager')} />; }
