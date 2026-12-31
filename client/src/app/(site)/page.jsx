import { ArrowRight, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { FaqList } from '@/components/site/faq-list';
import { Hero } from '@/components/site/hero';
import { PackageCard } from '@/components/site/package-card';
import { Reviews } from '@/components/site/reviews';
import { RouteMap } from '@/components/site/route-map';
import { Seats } from '@/components/site/seats';
import { TripCost } from '@/components/site/trip-cost';
import { Button } from '@/components/ui/button';
import { CATEGORIES } from '@/lib/constants';
import { departureDays, formatDate, plural, taka, waLink } from '@/lib/format';
import { getSite, load } from '@/lib/server-api';

const byDate = (a, b) => new Date(a.date) - new Date(b.date);
// Two rows of one wide and one narrow card, mirrored.
const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];
export default async function Home() {
  const [{ agency, settings }, destinations, all, reviews] = await Promise.all([getSite(), load('/destinations'), load('/packages?limit=50'), load('/reviews')]);
  const tours = [...all.data].sort((a, b) => b.featured - a.featured);
  const departures = tours.flatMap((p) => p.departures.map((d) => ({ ...d, pkg: p }))).sort(byDate);
  const open = departures.filter((d) => d.seatsLeft > 0);
  const places = destinations.data.map((d) => {
    const next = open.find((o) => o.pkg.destination?.slug === d.slug);
    // Formatted here because Node and browsers punctuate long dates differently.
    return { ...d, nextDate: next && formatDate(next.date, { weekday: 'long', day: 'numeric', month: 'long' }) };
  });
  const local = tours.filter((p) => p.destination?.country === 'Bangladesh').reverse().slice(0, 4);
  const abroad = tours.filter((p) => p.destination?.country !== 'Bangladesh').slice(0, 4);
  const bookable = [...local, ...tours.filter((p) => !local.includes(p))].filter((p) => p.departures.some((d) => d.seatsLeft > 0));
  const topReviews = [...reviews.data].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const categories = Object.keys(CATEGORIES).filter((c) => tours.some((p) => p.category === c));
  return (
    <>
      <Hero settings={settings} destinations={destinations.data} departures={departureDays(tours)} />

      {places.length > 0 && <section className="bg-ink py-20 text-white sm:py-28"><div className="wrap">
        <h2 className="title mb-10 max-w-2xl lg:mb-4">Every trip starts with one thread from Dhaka</h2>
        <RouteMap destinations={places} start={open[0]?.pkg.destination?.slug} />
      </div></section>}

      {departures.length > 0 && <section className="section wrap">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="title">Leaving soon</h2><Button asChild variant="link" className="px-0 text-lg"><Link href="/packages">All tours and dates<ArrowRight aria-hidden /></Link></Button></div>
        <ul className="mt-8 border-t-2 border-foreground">
          {departures.slice(0, 6).map((d) => (
            <li key={d._id} className="group relative grid grid-cols-[4.5rem_1fr_auto] items-center gap-x-4 border-b py-5 transition-colors hover:bg-muted sm:grid-cols-[11rem_1fr_10rem_8rem_3rem] sm:gap-x-6">
              <p className="flex flex-col leading-none sm:flex-row sm:items-center sm:gap-3"><span className="text-5xl font-bold tabular-nums sm:text-6xl" style={{ fontStretch: '80%' }}>{formatDate(d.date, { day: '2-digit' })}</span><span className="font-semibold sm:leading-tight">{formatDate(d.date, { month: 'short' })}<span className="hidden font-normal text-muted-foreground sm:block">{formatDate(d.date, { weekday: 'long' })}</span></span></p>
              <p className="min-w-0"><Link href={`/packages/${d.pkg.slug}`} className="text-xl leading-tight font-bold after:absolute after:inset-0 sm:text-2xl">{d.pkg.title}</Link><span className="block text-muted-foreground">{plural(d.pkg.days, 'day')}, {plural(d.pkg.nights, 'night')}<span className="sm:hidden">, {d.seatsLeft ? `${plural(d.seatsLeft, 'seat')} left` : 'full'}</span></span></p>
              <Seats left={d.seatsLeft} total={d.seatsTotal} className="hidden sm:block" />
              <p className="text-right text-xl font-bold tabular-nums sm:text-2xl">{taka(d.pkg.price)}</p>
              <ArrowRight className="hidden size-6 text-accent transition-transform group-hover:translate-x-1.5 sm:block" aria-hidden />
            </li>
          ))}
        </ul>
      </section>}

      {local.length > 0 && <section className="wrap pb-16 sm:pb-24">
        <h2 className="title max-w-3xl">A long weekend, inside Bangladesh</h2>
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">{local.map((p, i) => <PackageCard key={p._id} pkg={p} className={SPANS[i]} photoClass="aspect-[4/5] lg:aspect-auto lg:h-[33rem]" sizes="(min-width:1024px) 760px, (min-width:640px) 50vw, 100vw" />)}</div>
      </section>}

      <section className="section bg-secondary"><div className="wrap"><TripCost packages={bookable} settings={settings} /></div></section>

      {abroad.length > 0 && <section className="section wrap">
        <h2 className="title max-w-3xl">When you have a passport and a week</h2>
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">{abroad.map((p) => <PackageCard key={p._id} pkg={p} photoClass="aspect-[3/4]" />)}</div>
        <div className="mt-14 flex flex-wrap items-center gap-2"><p className="mr-3 text-lg font-semibold">Or choose by mood</p>{categories.map((c) => <Button key={c} asChild variant="outline"><Link href={`/packages?category=${c}`}>{CATEGORIES[c]}</Link></Button>)}</div>
      </section>}

      {reviews.data.length > 0 && <section className="section bg-ink text-white"><div className="wrap"><h2 className="mb-8 text-2xl text-thread">From people who came along</h2><Reviews reviews={topReviews} showTour lead /></div></section>}

      <section className="section wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
        <div><h2 className="title">Before you book</h2><p className="mt-4 max-w-sm text-lg text-muted-foreground">Still unsure? Write to us in Bangla or English and a person will answer.</p>
          <div className="mt-6 flex flex-wrap gap-3">{agency.whatsapp && <Button asChild size="lg"><a href={waLink(agency.whatsapp, 'Hello, I would like to ask about a tour.')} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Chat on WhatsApp</a></Button>}<Button asChild variant="outline" size="lg"><Link href="/contact">Contact us</Link></Button></div></div>
        <FaqList faqs={settings.faqs.slice(0, 5)} />
      </section>
    </>
  );
}
