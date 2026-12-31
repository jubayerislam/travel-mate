'use client';
import Link from 'next/link';
import { z } from 'zod';
import { ResourceManager } from '@/components/admin/resource-manager';
import { useCan } from '@/components/admin/shell';
import { formatDate } from '@/lib/format';
import { optional, optionalEmail, phone, required } from '@/lib/schemas';
const schema = z.object({ name: required('Name', 2), phone, email: optionalEmail, address: optional, emergencyContact: optional, notes: optional });
const fields = [{ name: 'name', label: 'Name', required: true }, { name: 'phone', label: 'Mobile number', required: true, half: true }, { name: 'email', label: 'Email', half: true }, { name: 'address', label: 'Address' }, { name: 'emergencyContact', label: 'Emergency contact' }, { name: 'notes', label: 'Notes', type: 'textarea' }];
const columns = [{ label: 'Name', cell: (c) => <Link className="font-semibold text-primary hover:underline" href={`/admin/customers/${c._id}`}>{c.name}</Link> }, { label: 'Phone', cell: (c) => c.phone }, { label: 'Email', cell: (c) => c.email || '–' }, { label: 'Customer since', cell: (c) => formatDate(c.createdAt) }];
export default function Customers() { return <ResourceManager title="Customers" noun="customer" endpoint="/admin/customers" {...{ schema, fields, columns }} defaults={{}} canEdit={useCan()('manager', 'staff')} />; }
