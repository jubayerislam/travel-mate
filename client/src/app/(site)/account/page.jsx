import { ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AddBooking, ChangePassword, SignOut } from '@/components/site/account-forms';
import { TripLink } from '@/components/site/trip-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { formatDate, plural, taka } from '@/lib/format';
import { getAccount, loadAccount } from '@/lib/server-api';

export const metadata = { title: 'My account', robots: { index: false } };
function Trip({ b }) {
  const due = b.dueAmount > 0 && ['pending', 'confirmed'].includes(b.status);
  return (
    <li className="group relative grid overflow-hidden rounded-xl bg-muted transition-colors hover:bg-secondary sm:grid-cols-[13rem_1fr]">
      <div className="relative min-h-40 bg-ink">{b.package?.images?.[0] && <Photo src={b.package.images[0]} sizes="(min-width:640px) 208px, 100vw" />}</div>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3"><StatusBadge status={b.status} /><span className="text-muted-foreground">{b.code}</span></div>
        <h3 className="mt-2 text-2xl"><TripLink code={b.code} phone={b.phone} className="after:absolute after:inset-0">{b.packageTitle}</TripLink></h3>
        <p className="mt-1 text-lg text-muted-foreground">{formatDate(b.travelDate)}, {plural(b.adults + b.children, 'traveller')}</p>
        <p className="mt-4 flex items-end justify-between gap-4"><span className="text-xl font-bold">{due ? <span className="text-accent">{taka(b.dueAmount).trim()} due</span> : taka(b.totalAmount).trim()}{due && <span className="block text-base font-normal text-muted-foreground">of {taka(b.totalAmount)}</span>}</span><ArrowRight className="size-6 text-accent transition-transform group-hover:translate-x-1.5" aria-hidden /></p>
      </div>
    </li>
  );
}
export default async function Account() {
  const account = await getAccount();
  if (!account) redirect('/login?next=/account');
  const bookings = await loadAccount('/bookings');
  const now = new Date();
  const active = (b) => ['pending', 'confirmed'].includes(b.status) && new Date(b.travelDate) >= now;
  const upcoming = bookings.filter(active).reverse();
  const past = bookings.filter((b) => !active(b));
  return (
    <>
      <div className="bg-ink text-white"><div className="wrap flex flex-wrap items-end justify-between gap-6 py-12 sm:py-16">
        <div><p lang="bn" className="bn text-5xl text-petal sm:text-6xl" aria-hidden>আমার যাত্রা</p><h1 className="title mt-1">{account.name}</h1><p className="mt-3 text-lg text-white/85">{account.phone}{account.email && `, ${account.email}`}</p></div>
        <SignOut />
      </div></div>
      <div className="wrap grid items-start gap-x-14 gap-y-12 py-12 lg:grid-cols-[1fr_22rem] lg:py-16">
        <div className="min-w-0 space-y-12">
          <section><h2 className="text-4xl">Coming up</h2>
            {upcoming.length ? <ul className="mt-6 space-y-4">{upcoming.map((b) => <Trip key={b.code} b={b} />)}</ul>
              : <div className="mt-6 rounded-xl bg-muted p-6 sm:p-9"><p className="text-2xl font-bold">No trips planned yet</p><p className="mt-1 text-lg text-muted-foreground">Tours you book while signed in appear here. Booked before? Add it with your booking code.</p><Button asChild variant="accent" size="lg" className="mt-5 rounded-full"><Link href="/packages">Find a tour</Link></Button></div>}</section>
          {past.length > 0 && <section><h2 className="text-4xl">Earlier</h2><ul className="mt-6 space-y-4">{past.map((b) => <Trip key={b.code} b={b} />)}</ul></section>}
        </div>
        <aside className="space-y-4">
          <section className="rounded-xl border p-6"><h2 className="text-2xl">Add a booking</h2><p className="mt-1 mb-5 text-muted-foreground">For a tour you booked by phone or before you had an account.</p><AddBooking phone={account.phone} /></section>
          <details className="group rounded-xl border p-6"><summary className="flex cursor-pointer list-none items-center justify-between text-xl font-bold [&::-webkit-details-marker]:hidden">Change password<ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden /></summary><ChangePassword phone={account.phone} /></details>
        </aside>
      </div>
    </>
  );
}
