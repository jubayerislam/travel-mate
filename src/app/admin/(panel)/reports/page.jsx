'use client';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { BarList, FinanceChart } from '@/components/admin/charts';
import { PageHead } from '@/components/admin/shell';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Select } from '@/components/ui/form';
import { ErrorState, LoadingRows } from '@/components/ui/state';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { useApi } from '@/hooks/use-api';
import { BOOKING_STATUS, EXPENSES, METHODS } from '@/lib/constants';
import { formatMonth, taka } from '@/lib/format';
function csv(name, head, rows) {
  // A leading quote stops spreadsheets from running text that looks like a formula.
  const cell = (v) => `"${(typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v)).replaceAll('"', '""')}"`;
  const url = URL.createObjectURL(new Blob([`\ufeff${[head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: `${name}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
const profit = (n) => <span className={n < 0 ? 'font-semibold text-destructive' : 'font-semibold'}>{taka(n)}</span>;
export default function Reports() {
  const [months, setMonths] = useState(6);
  const { data, error, reload } = useApi(`/admin/reports?months=${months}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const sum = (k) => data.monthly.reduce((s, m) => s + m[k], 0);
  const rows = (list, labels) => list.map((x) => ({ label: labels[x._id], value: x.total }));
  return (
    <><PageHead title="Reports"><Select aria-label="Period" className="w-auto" value={months} onChange={(e) => setMonths(e.target.value)} options={[3, 6, 12, 24].map((m) => ({ value: m, label: `Last ${m} months` }))} /></PageHead>
      {!data ? <Card><LoadingRows /></Card> : <div className="space-y-5">
        <Card><CardHeader title="Monthly finance" action={<Button size="sm" variant="outline" onClick={() => csv('monthly-finance', ['Month', 'Income', 'Expenses', 'Profit'], data.monthly.map((m) => [m.month, m.income, m.expenses, m.profit]))}><Download aria-hidden />Download CSV</Button>} /><FinanceChart data={data.monthly} />
          <Table><thead><tr><Th>Month</Th><Th right>Income</Th><Th right>Expenses</Th><Th right>Profit</Th></tr></thead><tbody>{data.monthly.toReversed().map((m) => <Tr key={m.month}><Td>{formatMonth(m.month)}</Td><Td right>{taka(m.income)}</Td><Td right>{taka(m.expenses)}</Td><Td right>{profit(m.profit)}</Td></Tr>)}<tr className="bg-muted font-semibold"><Td>Total</Td><Td right>{taka(sum('income'))}</Td><Td right>{taka(sum('expenses'))}</Td><Td right>{profit(sum('profit'))}</Td></tr></tbody></Table></Card>
        <div className="grid items-start gap-5 lg:grid-cols-3"><Card><CardHeader title="Income by method" /><BarList rows={rows(data.methods, METHODS)} /></Card><Card><CardHeader title="Expenses by category" /><BarList rows={rows(data.categories, EXPENSES)} /></Card><Card><CardHeader title="New bookings by status" /><BarList rows={rows(data.statuses, BOOKING_STATUS)} format={String} /></Card></div>
        <Card><CardHeader title="Profit by tour" description="All time. Counts money received and expenses linked to the tour." action={<Button size="sm" variant="outline" onClick={() => csv('profit-by-tour', ['Tour', 'Bookings', 'Travellers', 'Income', 'Expenses', 'Profit', 'Due'], data.tours.map((t) => [t.title, t.bookings, t.travelers, t.income, t.expenses, t.profit, t.due]))}><Download aria-hidden />Download CSV</Button>} /><Table className="mt-2"><thead><tr><Th>Tour</Th><Th right>Bookings</Th><Th right>Travellers</Th><Th right>Income</Th><Th right>Expenses</Th><Th right>Profit</Th><Th right>Still due</Th></tr></thead><tbody>{data.tours.map((t) => <Tr key={t._id}><Td className="min-w-48 font-medium">{t.title}</Td><Td right>{t.bookings}</Td><Td right>{t.travelers}</Td><Td right>{taka(t.income)}</Td><Td right>{taka(t.expenses)}</Td><Td right>{profit(t.profit)}</Td><Td right>{taka(t.due)}</Td></Tr>)}</tbody></Table></Card>
      </div>}</>
  );
}
