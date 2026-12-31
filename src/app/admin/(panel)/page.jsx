'use client';
import Link from 'next/link';
import { FinanceChart } from '@/components/admin/charts';
import { PageHead } from '@/components/admin/shell';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Empty, ErrorState, LoadingRows } from '@/components/ui/state';
import { Table, Td, Th, Tr } from '@/components/ui/table';
import { useApi } from '@/hooks/use-api';
import { formatDate, plural, taka } from '@/lib/format';
export default function Dashboard() {
  const { data, error, reload } = useApi('/admin/dashboard');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Card><LoadingRows /></Card>;
  const { totals: t, monthly, recent, upcoming } = data;
  const stats = [['Revenue received', taka(t.revenue), '/admin/reports'], ['Due from customers', taka(t.outstanding), '/admin/bookings?due=true'], ['Bookings', t.bookings, '/admin/bookings'], ['Customers', t.customers, '/admin/customers']];
  return (
    <>
      <PageHead title="Dashboard"><Button asChild><Link href="/admin/bookings?new=1">New booking</Link></Button></PageHead>
      {t.pendingPayments > 0 && <Link href="/admin/payments?status=pending" className="mb-5 block rounded-lg bg-[#fff1d1] p-4 font-medium text-[#7a4d00] hover:underline">{plural(t.pendingPayments, 'customer payment')} waiting for you to verify</Link>}
      <Card className="grid grid-cols-2 xl:grid-cols-4">{stats.map(([label, value, href]) => <Link key={label} href={href} className="p-5 transition-colors hover:bg-muted"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 font-display text-2xl font-bold sm:text-3xl">{value}</p></Link>)}</Card>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card><CardHeader title="Income and expenses" description="Last 6 months" /><FinanceChart data={monthly} /></Card>
        <Card><CardHeader title="Upcoming tours" />{upcoming.length ? <ul className="mt-2 divide-y">{upcoming.map((u) => { const booked = u.seatsTotal - u.seatsLeft; return <li key={u.departureId} className="px-5 py-3"><div className="flex justify-between gap-3"><span className="font-medium">{u.title}</span><span className="whitespace-nowrap text-muted-foreground">{formatDate(u.date, { day: 'numeric', month: 'short' })}</span></div><div className="mt-2 flex items-center gap-3 text-sm"><div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(booked / u.seatsTotal) * 100}%` }} /></div>{booked} of {u.seatsTotal} booked</div></li>; })}</ul> : <Empty title="No upcoming tours">Add dates to a package to see it here.</Empty>}</Card>
      </div>
      <Card className="mt-5"><CardHeader title="Recent bookings" action={<Button asChild variant="link" className="h-auto p-0"><Link href="/admin/bookings">See all</Link></Button>} />{recent.length ? <Table className="mt-2"><thead><tr><Th>Customer</Th><Th>Tour</Th><Th>Travel date</Th><Th>Status</Th><Th right>Total</Th></tr></thead><tbody>{recent.map((b) => <Tr key={b._id}><Td><Link className="font-medium text-primary hover:underline" href={`/admin/bookings/${b._id}`}>{b.contact.name}</Link></Td><Td>{b.packageTitle}</Td><Td className="whitespace-nowrap">{formatDate(b.travelDate)}</Td><Td><StatusBadge status={b.status} /></Td><Td right>{taka(b.totalAmount)}</Td></Tr>)}</tbody></Table> : <Empty title="No bookings yet" />}</Card>
    </>
  );
}
