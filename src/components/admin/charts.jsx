'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMonth, taka, takaShort } from '@/lib/format';

const SERIES = [['income', 'Income', 'var(--chart-1)'], ['expenses', 'Expenses', 'var(--chart-2)']];
function Tip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return <div className="rounded-md border bg-popover p-3 text-sm shadow-lg"><p className="font-semibold">{formatMonth(row.month)}</p>{SERIES.map(([k, l, c]) => <p key={k} className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: c }} />{l}<span className="ml-auto pl-4 tabular-nums">{taka(row[k])}</span></p>)}<p className="mt-1 flex border-t pt-1 font-semibold">Profit<span className="ml-auto tabular-nums">{taka(row.profit)}</span></p></div>;
}
export function FinanceChart({ data }) {
  return (
    <figure className="p-5 pt-3">
      <figcaption className="mb-3 flex gap-5 text-sm">{SERIES.map(([k, l, c]) => <span key={k} className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: c }} />{l}</span>)}</figcaption>
      <div className="h-64" role="img" aria-label="Monthly income and expenses">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 256 }}>
          <BarChart data={data} barGap={2} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" tickFormatter={formatMonth} tickLine={false} axisLine={{ stroke: 'var(--input)' }} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <YAxis tickFormatter={takaShort} tickLine={false} axisLine={false} width={58} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
            <Tooltip content={<Tip />} cursor={{ fill: 'var(--muted)' }} />
            {SERIES.map(([k, l, c]) => <Bar key={k} dataKey={k} name={l} fill={c} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
// One measure split by category: a single hue with every value printed.
export function BarList({ rows, format = taka }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className="p-5 text-muted-foreground">No data for this period</p>;
  return <ul className="space-y-3 p-5">{rows.map((r) => <li key={r.label}><p className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="font-medium tabular-nums">{format(r.value)}</span></p><div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-[var(--chart-1)]" style={{ width: `${Math.max(0, (r.value / max) * 100)}%` }} /></div></li>)}</ul>;
}
