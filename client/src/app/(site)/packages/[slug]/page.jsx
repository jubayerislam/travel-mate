import { Check, FileText, MessageCircle, Star, X } from 'lucide-react';
import { notFound } from 'next/navigation';
import { BookingForm } from '@/components/site/booking-form';
import { Gallery } from '@/components/site/gallery';
import { Reviews } from '@/components/site/reviews';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CATEGORIES } from '@/lib/constants';
import { plural, taka, waLink } from '@/lib/format';
import { placeOf } from '@/lib/places';
import { getAccount, getPackage, getSite, load } from '@/lib/server-api';

export async function generateMetadata({ params }) {
  const pkg = await getPackage(decodeURIComponent((await params).slug));
  return pkg ? { title: pkg.title, description: pkg.summary, openGraph: { title: pkg.title, description: pkg.summary, images: [pkg.images[0]] } } : {};
}
const List = ({ title, items, icon: Icon, tone }) => items.length > 0 && <div><h3 className="text-2xl">{title}</h3><ul className="mt-3 space-y-2 text-lg">{items.map((i) => <li key={i} className="flex gap-3"><Icon className={`mt-1.5 size-4 shrink-0 ${tone}`} aria-hidden />{i}</li>)}</ul></div>;
const whole = (v, min, fallback) => { const n = Number(typeof v === 'string' && v ? v : NaN); return Number.isInteger(n) && n >= min && n <= 100 ? n : fallback; };
export default async function PackagePage({ params, searchParams }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const pkg = await getPackage(decodeURIComponent(slug));
  if (!pkg) notFound();
  const [{ agency, settings }, account, reviews] = await Promise.all([getSite(), getAccount(), load(`/reviews?package=${pkg._id}`)]);
  const bn = placeOf(pkg.destination?.slug)?.bn;
  return (
    <>
      <Gallery images={pkg.images} title={pkg.title}>
        {bn && <p lang="bn" className="bn text-7xl sm:text-9xl" aria-hidden>{bn}</p>}
        <h1 className="mt-1 max-w-3xl text-3xl leading-tight sm:text-5xl">{pkg.title}</h1>
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-lg"><span>{plural(pkg.days, 'day')}, {plural(pkg.nights, 'night')}</span><span>{pkg.destination?.name}, {CATEGORIES[pkg.category].toLowerCase()}</span>{pkg.ratingCount > 0 && <span className="flex items-center gap-1.5"><Star className="size-5 fill-star text-star" aria-hidden />{pkg.ratingAverage.toFixed(1)} from {plural(pkg.ratingCount, 'review')}</span>}</p>
      </Gallery>
      <div className="wrap grid gap-x-16 gap-y-12 py-12 lg:grid-cols-[1fr_26rem] lg:py-16">
        <div className="min-w-0">
          <p className="max-w-[60ch] text-2xl leading-snug font-medium whitespace-pre-line">{pkg.description}</p>
          {pkg.itinerary.length > 0 && <section className="mt-14"><h2 className="text-4xl sm:text-5xl">Day by day</h2>
            <ol className="mt-8">{pkg.itinerary.map((d, i) => (
              <li key={i} className="group relative grid grid-cols-[3.5rem_1fr] gap-x-5 pb-10 last:pb-0 sm:grid-cols-[5rem_1fr]">
                <span className="stitch-y absolute top-14 bottom-0 left-[1.7rem] text-accent group-last:hidden sm:left-[2.45rem]" aria-hidden />
                <p className="text-center text-5xl leading-none font-bold text-primary tabular-nums sm:text-6xl" style={{ fontStretch: '80%' }}><span className="sr-only">Day </span>{i + 1}</p>
                <div className="pt-1"><h3 className="text-2xl leading-tight">{d.title}</h3><p className="mt-1.5 max-w-prose text-lg text-muted-foreground">{d.details}</p></div>
              </li>))}</ol></section>}
          <section className="mt-14 grid gap-10 rounded-lg bg-muted p-6 sm:grid-cols-2 sm:p-9"><List title="Included" items={pkg.includes} icon={Check} tone="text-success" /><List title="Not included" items={pkg.excludes} icon={X} tone="text-destructive" /><List title="Documents to upload" items={pkg.requiredDocuments} icon={FileText} tone="text-primary" />
            {settings.cancellationPolicy && <div><h3 className="text-2xl">Cancellation</h3><p className="mt-3 text-lg text-muted-foreground">{settings.cancellationPolicy}</p></div>}</section>
          {reviews.data.length > 0 && <section className="mt-14"><h2 className="mb-8 text-4xl">Reviews</h2><Reviews reviews={reviews.data} /></section>}
        </div>
        <aside id="book" className="scroll-mt-24 lg:-mt-32"><Card className="relative p-5 shadow-2xl shadow-ink/15 sm:p-7">
          <h2 className="text-4xl">{taka(pkg.price)} <span className="text-lg font-normal text-muted-foreground">per adult</span></h2>
          {pkg.regularPrice > pkg.price && <p className="mt-1 text-muted-foreground">Regular price <s>{taka(pkg.regularPrice)}</s></p>}
          <div className="mt-6"><BookingForm pkg={pkg} settings={settings} account={account} startAdults={whole(sp.adults, 1, 2)} startChildren={whole(sp.children, 0, 0)} /></div>
        </Card>
        {agency.whatsapp && <Button asChild variant="outline" size="lg" className="mt-4 w-full"><a href={waLink(agency.whatsapp, `Hello, I have a question about ${pkg.title}.`)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Ask about this tour</a></Button>}</aside>
      </div>
      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-background px-5 py-3 lg:hidden"><p className="text-xl leading-tight font-bold">{taka(pkg.price)}<span className="block text-sm font-normal text-muted-foreground">per adult</span></p><Button asChild variant="accent" size="lg"><a href="#book">Choose a date</a></Button></div>
    </>
  );
}
