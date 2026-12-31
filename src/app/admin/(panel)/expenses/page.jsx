'use client';
import { z } from 'zod';
import { ResourceManager } from '@/components/admin/resource-manager';
import { useApi } from '@/hooks/use-api';
import { EXPENSES, options } from '@/lib/constants';
import { dayInput, formatDate, taka } from '@/lib/format';
import { amount, optional, required } from '@/lib/schemas';
const schema = z.object({ title: required('Title'), category: required('Category'), amount, date: required('Date').transform((d) => `${d}T12:00:00+06:00`), package: optional, note: optional });
const columns = [{ label: 'Date', cell: (e) => <span className="whitespace-nowrap">{formatDate(e.date)}</span> }, { label: 'Expense', cell: (e) => <><span className="font-semibold">{e.title}</span><span className="block text-muted-foreground">{EXPENSES[e.category]}</span></> }, { label: 'Tour', cell: (e) => e.package?.title ?? 'General' }, { label: 'Amount', right: true, cell: (e) => taka(e.amount) }];
export default function Expenses() {
  const { data: packages } = useApi('/admin/packages?limit=100');
  const fields = [{ name: 'title', label: 'Title', required: true }, { name: 'category', label: 'Category', type: 'select', options: options(EXPENSES), required: true, half: true }, { name: 'amount', label: 'Amount', type: 'number', required: true, half: true }, { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'package', label: 'Tour', type: 'select', placeholder: 'General expense', options: packages?.map((p) => ({ value: p._id, label: p.title })), hint: 'Choose a tour to count this in its profit' }, { name: 'note', label: 'Note', type: 'textarea' }];
  return <ResourceManager title="Expenses" noun="expense" endpoint="/admin/expenses" {...{ schema, fields, columns }} defaults={{ category: 'transport', date: dayInput() }} toForm={(e) => ({ ...e, date: dayInput(e.date), package: e.package?._id ?? '' })} />;
}
