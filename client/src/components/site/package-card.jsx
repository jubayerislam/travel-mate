import { Star } from 'lucide-react';
import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
import { formatDate, plural, taka } from '@/lib/format';
import { placeOf } from '@/lib/places';
import { cn } from '@/lib/utils';

export function PackageCard({ pkg, className, photoClass = 'aspect-[4/5]', sizes = '(min-width:1024px) 420px, (min-width:640px) 50vw, 100vw' }) {
  const next = pkg.departures.find((d) => d.seatsLeft > 0);
  const bn = placeOf(pkg.destination?.slug)?.bn;
  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div className={cn('relative overflow-hidden rounded-lg bg-secondary', photoClass)}>
        <Photo src={pkg.images[0]} sizes={sizes} className="transition-transform duration-700 ease-out group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 via-45% to-transparent" />
        {pkg.regularPrice > pkg.price && <p className="absolute top-4 left-4 rounded-sm bg-accent px-2.5 py-1 text-sm font-semibold text-white">Save {taka(pkg.regularPrice - pkg.price)}</p>}
        <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3 text-white">
          {bn ? <p lang="bn" className="bn text-[2.75rem] sm:text-5xl">{bn}</p> : <p className="text-3xl font-bold">{pkg.destination?.name}</p>}
          <p className="pb-2 font-semibold whitespace-nowrap">{plural(pkg.days, 'day')}</p>
        </div>
      </div>
      <div className="flex items-start justify-between gap-5 pt-4">
        <div className="min-w-0"><h3 className="text-2xl leading-tight"><Link href={`/packages/${pkg.slug}`} className="decoration-accent decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0">{pkg.title}</Link></h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-muted-foreground"><span>{next ? `Leaves ${formatDate(next.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${plural(next.seatsLeft, 'seat')} left` : 'New dates coming soon'}</span>
            {pkg.ratingCount > 0 && <span className="flex items-center gap-1 font-semibold text-foreground"><Star className="size-4 fill-star text-star" aria-hidden /><span className="sr-only">Rated</span>{pkg.ratingAverage.toFixed(1)}</span>}</p></div>
        <p className="text-right text-2xl leading-tight font-bold">{taka(pkg.price)}<span className="block text-sm font-normal text-muted-foreground">per adult</span></p>
      </div>
    </article>
  );
}
