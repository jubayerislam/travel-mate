import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { PageTitle } from '@/components/site/page-title';
import { Photo } from '@/components/ui/photo';
import { plural, taka } from '@/lib/format';
import { placeOf } from '@/lib/places';
import { load } from '@/lib/server-api';
export const metadata = { title: 'Destinations' };
export default async function Destinations() {
  const { data } = await load('/destinations');
  const groups = [['Inside Bangladesh', data.filter((d) => d.country === 'Bangladesh')], ['Further away', data.filter((d) => d.country !== 'Bangladesh')]].filter((g) => g[1].length);
  return (
    <>
      <PageTitle title="Destinations" bn="চলুন যাই">Start close to home or fly somewhere new.</PageTitle>
      {groups.map(([title, items]) => (
        <section key={title} className="wrap py-14 last:pb-24"><h2 className="text-3xl">{title}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">{items.map((d) => (
            <li key={d._id} className="group relative flex min-h-80 flex-col justify-end overflow-hidden rounded-lg bg-ink p-6 text-white sm:min-h-96 sm:p-8">
              <Photo src={d.image} sizes="(min-width:768px) 50vw, 100vw" className="transition-transform duration-700 ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 via-50% to-transparent" />
              <div className="relative">{placeOf(d.slug) && <p lang="bn" className="bn text-6xl sm:text-7xl" aria-hidden>{placeOf(d.slug).bn}</p>}
                <h3 className="mt-1 text-2xl"><Link href={`/packages?destination=${d.slug}`} className="after:absolute after:-inset-x-8 after:-top-80 after:-bottom-8">{d.name}</Link></h3>
                <p className="text-lg text-white/85">{d.summary}</p>
                <p className="mt-2 flex items-center gap-2 text-lg font-semibold">{d.packageCount ? `${plural(d.packageCount, 'tour')} from ${taka(d.fromPrice)}` : 'Tours coming soon'}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1.5" aria-hidden /></p></div>
            </li>))}</ul></section>
      ))}
    </>
  );
}
